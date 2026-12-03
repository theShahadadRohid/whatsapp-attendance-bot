import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import { AdminModel } from "../auth/admin.model.js";

import type { UpdateAccountProfileInput } from "./account.schema.js";
import type { AccountProfile } from "./account.types.js";

function unauthenticatedError(): AppError {
  return new AppError(
    ERROR_MESSAGES.UNAUTHENTICATED,
    HTTP_STATUS.UNAUTHORIZED,
    ERROR_CODES.UNAUTHENTICATED,
  );
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function updateMyAccountProfile(
  adminId: string,
  input: UpdateAccountProfileInput,
): Promise<AccountProfile> {
  const update: {
    fullName?: string;
    email?: string;
  } = {};

  if (input.fullName !== undefined) {
    update.fullName = input.fullName;
  }

  if (input.email !== undefined) {
    update.email = input.email;
  }

  let updatedAdmin;

  try {
    updatedAdmin = await AdminModel.findOneAndUpdate(
      {
        _id: adminId,
        role: "manager",
        isActive: true,
      },
      {
        $set: update,
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .select("_id fullName email role createdAt updatedAt")
      .lean();
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(
        "This email address is already being used by another account.",
        HTTP_STATUS.CONFLICT,
        ERROR_CODES.DUPLICATE_RESOURCE,
      );
    }

    throw error;
  }

  if (!updatedAdmin) {
    throw unauthenticatedError();
  }

  return {
    id: updatedAdmin._id.toString(),
    fullName: updatedAdmin.fullName,
    email: updatedAdmin.email,
    role: updatedAdmin.role,
    createdAt: updatedAdmin.createdAt,
    updatedAt: updatedAdmin.updatedAt,
  };
}