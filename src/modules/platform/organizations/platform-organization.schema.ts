
import { z } from "zod";

import { ORGANIZATION_STATUSES } from "./platform-organization.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID.");

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(100)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain lowercase letters, numbers and hyphens only.",
  );

const officeLocationSchema = z
  .object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  })
  .strict();

const organizationSettingsSchema = z
  .object({
    timezone: z.string().trim().min(1).max(100),
    currency: z
      .string()
      .trim()
      .length(3)
      .transform((value) => value.toUpperCase()),
    officeLocation: officeLocationSchema.optional(),
    officeRadiusMeters: z.number().int().min(1).max(1000),
  })
  .strict();

const initialAdminSchema = z
  .object({
    fullName: z.string().trim().min(2).max(100),
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(128),
    confirmPassword: z.string().min(8).max(128),
  })
  .strict()
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const createPlatformOrganizationSchema = z
  .object({
    name: z.string().trim().min(2).max(150),
    slug: slugSchema,
    initialAdmin: initialAdminSchema,
    subscriptionId: objectIdSchema.nullable().optional(),
    settings: organizationSettingsSchema.partial().optional(),
  })
  .strict();

export const updatePlatformOrganizationSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    slug: slugSchema.optional(),
    settings: organizationSettingsSchema.partial().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided.",
  });

export const updateOrganizationStatusSchema = z
  .object({
    status: z.enum(ORGANIZATION_STATUSES),
  })
  .strict();

export const listPlatformOrganizationsSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
    status: z.enum(ORGANIZATION_STATUSES).optional(),
  })
  .strict();

export const organizationIdSchema = z
  .object({
    id: objectIdSchema,
  })
  .strict();

export type CreatePlatformOrganizationInput = z.infer<
  typeof createPlatformOrganizationSchema
>;

export type UpdatePlatformOrganizationInput = z.infer<
  typeof updatePlatformOrganizationSchema
>;

export type UpdateOrganizationStatusInput = z.infer<
  typeof updateOrganizationStatusSchema
>;

export type ListPlatformOrganizationsInput = z.infer<
  typeof listPlatformOrganizationsSchema
>;
