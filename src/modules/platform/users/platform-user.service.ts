
import argon2 from "argon2";

import { PlatformUserModel } from "./platform-user.model.js";

import {
  PLATFORM_ROLE_DEFAULT_PERMISSIONS,
  type PlatformPermission,
} from "../permissions/platform-permissions.js";

import type {
  CreatePlatformUserInput,
  ListPlatformUsersInput,
  UpdatePlatformUserInput,
} from "./platform-user.schema.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}


export async function createPlatformUser(
  input: CreatePlatformUserInput,
) {
  const passwordHash = await argon2.hash(input.password);

  const permissions =
    input.permissions ??
    PLATFORM_ROLE_DEFAULT_PERMISSIONS[input.role];

  const platformUser = await PlatformUserModel.create({
    fullName: input.fullName,
    email: input.email,
    passwordHash,
    role: input.role,
    permissions: [...permissions],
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
    update.permissions = [...input.permissions];
  } else if (input.role !== undefined) {
    update.permissions = [
      ...PLATFORM_ROLE_DEFAULT_PERMISSIONS[input.role],
    ];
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
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .select("-passwordHash")
    .lean();
}
