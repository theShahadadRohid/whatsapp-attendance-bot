
import argon2 from "argon2";

import { AppError } from "../../../common/errors/app-error.js";
import { ERROR_CODES } from "../../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../../common/errors/error-status.js";

import { PlatformUserModel } from "./platform-user.model.js";

import {
  PLATFORM_ROLE_DEFAULT_PERMISSIONS,
  type PlatformPermission,
} from "../permissions/platform-permissions.js";

import type { AuthenticatedPlatformUser } from "../auth/platform-auth.types.js";

import type {
  ChangePlatformPasswordInput,
  CreatePlatformUserInput,
  ListPlatformUsersInput,
  UpdatePlatformUserInput,
} from "./platform-user.schema.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function permissionDenied(): AppError {
  return new AppError(
    ERROR_MESSAGES.PERMISSION_DENIED,
    HTTP_STATUS.FORBIDDEN,
    ERROR_CODES.PERMISSION_DENIED,
  );
}

function resolvePermissions(
  requestedPermissions: readonly PlatformPermission[],
  actor: AuthenticatedPlatformUser,
): PlatformPermission[] {
  if (actor.role === "platform_owner") {
    return [...requestedPermissions];
  }

  const allowedPermissions = new Set(actor.permissions);

  if (
    requestedPermissions.some(
      (permission) => !allowedPermissions.has(permission),
    )
  ) {
    throw permissionDenied();
  }

  return [...requestedPermissions];
}

function getDefaultPermissionsForActor(
  role: "platform_admin" | "platform_support",
  actor: AuthenticatedPlatformUser,
): PlatformPermission[] {
  const defaults = PLATFORM_ROLE_DEFAULT_PERMISSIONS[role];

  if (actor.role === "platform_owner") {
    return [...defaults];
  }

  const allowedPermissions = new Set(actor.permissions);

  return defaults.filter((permission) =>
    allowedPermissions.has(permission),
  );
}

export async function createPlatformUser(
  input: CreatePlatformUserInput,
  actor: AuthenticatedPlatformUser,
) {
  const passwordHash = await argon2.hash(input.password);

  const permissions = input.permissions
    ? resolvePermissions(input.permissions, actor)
    : getDefaultPermissionsForActor(input.role, actor);

  const platformUser = await PlatformUserModel.create({
    fullName: input.fullName,
    email: input.email,
    passwordHash,
    role: input.role,
    permissions,
    isActive: true,
  });

  return PlatformUserModel.findById(platformUser._id)
    .select("-passwordHash")
    .lean();
}

export async function listPlatformUsers(
  input: ListPlatformUsersInput,
) {
  const { page, limit, search, role } = input;

  const filter: Record<string, unknown> = {
    role: role
      ? role
      : { $in: ["platform_admin", "platform_support"] },
  };

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    filter.$or = [
      { fullName: searchRegex },
      { email: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    PlatformUserModel.find(filter)
      .select("-passwordHash")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    PlatformUserModel.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getPlatformUserById(id: string) {
  return PlatformUserModel.findOne({
    _id: id,
    role: { $in: ["platform_admin", "platform_support"] },
  })
    .select("-passwordHash")
    .lean();
}

export async function updatePlatformUser(
  id: string,
  input: UpdatePlatformUserInput,
  actor: AuthenticatedPlatformUser,
) {
  const update: {
    fullName?: string;
    email?: string;
    role?: "platform_admin" | "platform_support";
    permissions?: PlatformPermission[];
  } = {};

  if (input.fullName !== undefined) {
    update.fullName = input.fullName;
  }

  if (input.email !== undefined) {
    update.email = input.email;
  }

  if (input.role !== undefined) {
    update.role = input.role;
  }

  if (input.permissions !== undefined) {
    update.permissions = resolvePermissions(
      input.permissions,
      actor,
    );
  } else if (input.role !== undefined) {
    update.permissions = getDefaultPermissionsForActor(
      input.role,
      actor,
    );
  }

  return PlatformUserModel.findOneAndUpdate(
    {
      _id: id,
      role: { $in: ["platform_admin", "platform_support"] },
    },
    {
      $set: update,
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .select("-passwordHash")
    .lean();
}

export async function setPlatformUserActiveStatus(
  id: string,
  isActive: boolean,
) {
  return PlatformUserModel.findOneAndUpdate(
    {
      _id: id,
      role: { $in: ["platform_admin", "platform_support"] },
    },
    {
      $set: { isActive },
      $inc: { tokenVersion: 1 },
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .select("-passwordHash")
    .lean();
}

export async function changePlatformPassword(
  platformUserId: string,
  input: ChangePlatformPasswordInput,
) {
  const platformUser = await PlatformUserModel.findById(
    platformUserId,
  ).select("+passwordHash");

  if (!platformUser || !platformUser.isActive) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  const passwordMatches = await argon2.verify(
    platformUser.passwordHash,
    input.currentPassword,
  );

  if (!passwordMatches) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  const newPasswordHash = await argon2.hash(input.newPassword);
  const currentTokenVersion = platformUser.tokenVersion ?? 0;

  const result = await PlatformUserModel.updateOne(
    {
      _id: platformUserId,
      passwordHash: platformUser.passwordHash,
      $or: [
        { tokenVersion: currentTokenVersion },
        { tokenVersion: { $exists: false } },
      ],
    },
    {
      $set: {
        passwordHash: newPasswordHash,
      },
      $inc: {
        tokenVersion: 1,
      },
    },
  );

  if (result.modifiedCount !== 1) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  return {
    message: "Password changed successfully. Please log in again.",
  };
}
