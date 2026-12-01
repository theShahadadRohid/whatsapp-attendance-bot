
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

export type CreatePlatformUserInput = z.infer<
  typeof createPlatformUserSchema
>;

export type UpdatePlatformUserInput = z.infer<
  typeof updatePlatformUserSchema
>;

export type ListPlatformUsersInput = z.infer<
  typeof listPlatformUsersSchema
>;
