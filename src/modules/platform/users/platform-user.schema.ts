
import { z } from "zod";

import { PLATFORM_PERMISSIONS } from "../permissions/platform-permissions.js";

const manageablePlatformRoles = [
  "platform_admin",
  "platform_support",
] as const;

const platformPermissionSchema = z.enum(PLATFORM_PERMISSIONS);

export const createPlatformUserSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2)
    .max(100),

  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(12)
    .max(128),

  role: z.enum(manageablePlatformRoles),

  permissions: z
    .array(platformPermissionSchema)
    .optional(),
}).strict();

export const updatePlatformUserSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional(),

  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase())
    .optional(),

  role: z
    .enum(manageablePlatformRoles)
    .optional(),

  permissions: z
    .array(platformPermissionSchema)
    .optional(),
}).strict().refine(
  (value) => Object.keys(value).length > 0,
  {
    message: "At least one field must be provided.",
  },
);

export const listPlatformUsersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  role: z.enum(manageablePlatformRoles).optional(),
}).strict();

export const platformUserIdSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid platform user ID."),
});

export const changePlatformPasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1)
    .max(128),

  newPassword: z
    .string()
    .min(12)
    .max(128),

  confirmNewPassword: z
    .string()
    .min(1)
    .max(128),
}).strict().refine(
  (value) => value.newPassword === value.confirmNewPassword,
  {
    message: "New password and confirmation do not match.",
    path: ["confirmNewPassword"],
  },
).refine(
  (value) => value.currentPassword !== value.newPassword,
  {
    message: "New password must be different from the current password.",
    path: ["newPassword"],
  },
);

export type CreatePlatformUserInput = z.infer<
  typeof createPlatformUserSchema
>;

export type UpdatePlatformUserInput = z.infer<
  typeof updatePlatformUserSchema
>;

export type ListPlatformUsersInput = z.infer<
  typeof listPlatformUsersSchema
>;

export type ChangePlatformPasswordInput = z.infer<
  typeof changePlatformPasswordSchema
>;
