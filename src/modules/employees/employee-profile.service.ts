
import { EmployeeModel } from "./employee.model.js";
import type { EmployeeProfileUpdateInput } from "./employee.types.js";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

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

/**
 * Updates only the authenticated employee's own profile fields.
 * Employee ID must come from the verified authentication token.
 */
export async function updateEmployeeProfile(
  employeeId: string,
  input: EmployeeProfileUpdateInput,
) {
  try {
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
      employee.nickname = input.nickname ?? undefined;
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
