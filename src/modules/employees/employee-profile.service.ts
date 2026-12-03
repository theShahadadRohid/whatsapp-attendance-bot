import { EmployeeModel } from "./employee.model.js";
import type { EmployeeProfileUpdateInput } from "./employee.types.js";

import {
  cloudinary,
  isCloudinaryConfigured,
} from "../../config/cloudinary.js";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

const PROFILE_PHOTO_FOLDER = "attendance-saas/employees";

function createProfileError(
  message: string,
  status: number,
  code: string,
): AppError {
  return new AppError(message, status, code);
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function ensureCloudinaryConfigured(): void {
  if (!isCloudinaryConfigured) {
    throw createProfileError(
      "Profile photo storage is not configured.",
      HTTP_STATUS.SERVICE_UNAVAILABLE,
      ERROR_CODES.SERVICE_UNAVAILABLE,
    );
  }
}

async function getActiveEmployee(employeeId: string) {
  const employee = await EmployeeModel.findById(employeeId);

  if (!employee) {
    throw createProfileError(
      ERROR_MESSAGES.EMPLOYEE_NOT_FOUND,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.EMPLOYEE_NOT_FOUND,
    );
  }

  if (!employee.isActive) {
    throw createProfileError(
      ERROR_MESSAGES.EMPLOYEE_INACTIVE,
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.EMPLOYEE_INACTIVE,
    );
  }

  return employee;
}

async function uploadProfilePhoto(buffer: Buffer) {
  return new Promise<{ url: string; publicId: string }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: PROFILE_PHOTO_FOLDER,
          resource_type: "image",
          allowed_formats: ["jpg", "jpeg", "png", "webp"],
          transformation: [
            {
              width: 512,
              height: 512,
              crop: "fill",
              gravity: "face",
              quality: "auto",
            },
          ],
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error("Cloudinary upload failed."));
            return;
          }

          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        },
      );

      stream.end(buffer);
    },
  );
}

async function deleteCloudinaryPhoto(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });
}

/**
 * Updates only the authenticated employee's own profile fields.
 */
export async function updateEmployeeProfile(
  employeeId: string,
  input: EmployeeProfileUpdateInput,
) {
  try {
    const employee = await getActiveEmployee(employeeId);

    if (input.officialEmail !== undefined) {
      const existingEmployee = await EmployeeModel.findOne({
        officialEmail: input.officialEmail,
        _id: { $ne: employee._id },
      })
        .select("_id")
        .lean();

      if (existingEmployee) {
        throw createProfileError(
          ERROR_MESSAGES.DUPLICATE_RESOURCE,
          HTTP_STATUS.CONFLICT,
          ERROR_CODES.DUPLICATE_RESOURCE,
        );
      }
    }

    if (input.fullName !== undefined) {
      employee.fullName = input.fullName;
    }

    if (input.nickname !== undefined) {
      employee.nickname = input.nickname;
    }

    if (input.officialEmail !== undefined) {
      employee.officialEmail = input.officialEmail;
    }

    const updatedEmployee = await employee.save();

    return {
      id: updatedEmployee._id.toString(),
      fullName: updatedEmployee.fullName,
      nickname: updatedEmployee.nickname ?? null,
      officialEmail: updatedEmployee.officialEmail,
      profilePhoto: updatedEmployee.profilePhoto
        ? {
            url: updatedEmployee.profilePhoto.url,
          }
        : null,
    };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw createProfileError(
        ERROR_MESSAGES.DUPLICATE_RESOURCE,
        HTTP_STATUS.CONFLICT,
        ERROR_CODES.DUPLICATE_RESOURCE,
      );
    }

    throw error;
  }
}

/**
 * Uploads or replaces the authenticated employee's profile photo.
 * The previous Cloudinary image is deleted after the database is updated.
 */
export async function uploadEmployeeProfilePhoto(
  employeeId: string,
  buffer: Buffer,
) {
  ensureCloudinaryConfigured();

  const employee = await getActiveEmployee(employeeId);

  let uploadedPhoto: { url: string; publicId: string };

  try {
    uploadedPhoto = await uploadProfilePhoto(buffer);
  } catch {
    throw createProfileError(
      "The profile photo could not be uploaded. Please try again.",
      HTTP_STATUS.SERVICE_UNAVAILABLE,
      ERROR_CODES.SERVICE_UNAVAILABLE,
    );
  }

  const previousPublicId = employee.profilePhoto?.publicId;

  try {
    employee.profilePhoto = {
      url: uploadedPhoto.url,
      publicId: uploadedPhoto.publicId,
    };

    await employee.save();
  } catch (error) {
    // Remove the newly uploaded image if saving to MongoDB fails.
    try {
      await deleteCloudinaryPhoto(uploadedPhoto.publicId);
    } catch {
      // Preserve the original database error.
    }

    throw error;
  }

  // Delete the previous image only after the new image is saved.
  if (previousPublicId) {
    try {
      await deleteCloudinaryPhoto(previousPublicId);
    } catch {
      // The new profile photo is already saved; cleanup can be retried later.
    }
  }

  return {
    url: uploadedPhoto.url,
  };
}

/**
 * Removes the authenticated employee's profile photo.
 */
export async function removeEmployeeProfilePhoto(employeeId: string) {
  ensureCloudinaryConfigured();

  const employee = await getActiveEmployee(employeeId);
  const previousPublicId = employee.profilePhoto?.publicId;

  if (!previousPublicId) {
    return {
      profilePhoto: null,
    };
  }

  // Clear MongoDB first so the employee's profile is immediately updated.
  employee.set("profilePhoto", undefined);
  await employee.save();

  try {
    await deleteCloudinaryPhoto(previousPublicId);
  } catch {
    // The database has already been updated. Cloudinary cleanup can be retried.
  }

  return {
    profilePhoto: null,
  };
}