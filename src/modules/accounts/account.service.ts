import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import { AdminModel } from "../auth/admin.model.js";

import type { UpdateAccountProfileInput } from "./account.schema.js";
import type { AccountProfile } from "./account.types.js";

export async function getMyAccountProfile(
  adminId: string,
): Promise<AccountProfile> {
  const admin = await AdminModel.findOne({
    _id: adminId,
    role: "manager",
    isActive: true,
  })
    .select("_id fullName email role createdAt updatedAt")
    .lean();

  if (!admin) {
    throw new AppError(
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  return {
    id: admin._id.toString(),
    fullName: admin.fullName,
    email: admin.email,
    role: admin.role,
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
  };
}

export async function updateMyAccountProfile(
  adminId: string,
  input: UpdateAccountProfileInput,
): Promise<AccountProfile> {
  try {
    const admin = await AdminModel.findOneAndUpdate(
      {
        _id: adminId,
        role: "manager",
        isActive: true,
      },
      {
        $set: input,
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .select("_id fullName email role createdAt updatedAt")
      .lean();

    if (!admin) {
      throw new AppError(
        ERROR_MESSAGES.UNAUTHENTICATED,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    return {
      id: admin._id.toString(),
      fullName: admin.fullName,
      email: admin.email,
      role: admin.role,
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(
        "An account with this email address already exists.",
        HTTP_STATUS.CONFLICT,
        ERROR_CODES.DUPLICATE_RESOURCE,
      );
    }

    throw error;
  }
}