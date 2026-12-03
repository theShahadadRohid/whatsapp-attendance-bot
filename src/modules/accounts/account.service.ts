
import { AdminModel } from "../auth/admin.model.js";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import type { UpdateAccountProfileInput } from "./account.schema.js";
import type { AccountProfile } from "./account.types.js";

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function toAccountProfile(admin: {
  _id: unknown;
  fullName: string;
  email: string;
  role: AccountProfile["role"];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): AccountProfile {
  return {
    id: String(admin._id),
    fullName: admin.fullName,
    email: admin.email,
    role: admin.role,
    isActive: admin.isActive,
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
  };
}

async function getActiveAdminOrThrow(adminId: string) {
  const admin = await AdminModel.findById(adminId)
    .select("_id fullName email role isActive createdAt updatedAt")
    .lean();

  if (!admin) {
    throw new AppError(
      "Admin account not found.",
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
    );
  }

  if (!admin.isActive) {
    throw new AppError(
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  return admin;
}

export async function getMyAccountProfile(
  adminId: string,
): Promise<AccountProfile> {
  const admin = await getActiveAdminOrThrow(adminId);

  return toAccountProfile(admin);
}

export async function updateMyAccountProfile(
  adminId: string,
  input: UpdateAccountProfileInput,
): Promise<AccountProfile> {
  await getActiveAdminOrThrow(adminId);

  try {
    const updatedAdmin = await AdminModel.findByIdAndUpdate(
      adminId,
      {
        $set: {
          ...(input.fullName !== undefined
            ? { fullName: input.fullName }
            : {}),
          ...(input.email !== undefined
            ? { email: input.email }
            : {}),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .select("_id fullName email role isActive createdAt updatedAt")
      .lean();

    if (!updatedAdmin) {
      throw new AppError(
        "Admin account not found.",
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    return toAccountProfile(updatedAdmin);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(
        "This email address is already associated with another account.",
        HTTP_STATUS.CONFLICT,
        ERROR_CODES.DUPLICATE_RESOURCE,
      );
    }

    throw error;
  }
}
