
import { z } from "zod";

import { ORGANIZATION_PERMISSIONS } from "../../../constants/permissions.js";

import {
  ORGANIZATION_MEMBER_ROLES,
  ORGANIZATION_MEMBER_TYPES,
  ORGANIZATION_MEMBERSHIP_STATUSES,
} from "./organization-membership.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID.");

const permissionSchema = z.enum(ORGANIZATION_PERMISSIONS);

const permissionsSchema = z
  .array(permissionSchema)
  .max(ORGANIZATION_PERMISSIONS.length)
  .refine(
    (permissions) => new Set(permissions).size === permissions.length,
    {
      message: "Duplicate permissions are not allowed.",
    },
  );

const membershipStatusSchema = z.enum(
  ORGANIZATION_MEMBERSHIP_STATUSES,
);

const adminMembershipSchema = z
  .object({
    organizationId: objectIdSchema,
    memberType: z.literal("admin"),
    memberId: objectIdSchema,
    role: z.enum(["admin", "moderator"]),
    permissions: permissionsSchema.optional(),
    status: membershipStatusSchema.optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.role === "moderator" ||
      !value.permissions ||
      value.permissions.length === 0,
    {
      message: "Custom permissions can only be assigned to moderators.",
      path: ["permissions"],
    },
  );

const employeeMembershipSchema = z
  .object({
    organizationId: objectIdSchema,
    memberType: z.literal("employee"),
    memberId: objectIdSchema,
    status: membershipStatusSchema.optional(),
  })
  .strict();

export const createOrganizationMembershipSchema =
  z.discriminatedUnion("memberType", [
    adminMembershipSchema,
    employeeMembershipSchema,
  ]);

export const updateOrganizationMembershipSchema = z
  .object({
    // Owner cannot be assigned or transferred through this endpoint.
    role: z.enum(["admin", "moderator", "employee"]).optional(),
    permissions: permissionsSchema.optional(),
    status: membershipStatusSchema.optional(),
  })
  .strict()
  .refine(
    (value) => Object.keys(value).length > 0,
    {
      message: "At least one field must be provided.",
    },
  )
  .refine(
    (value) =>
      value.role === undefined ||
      value.role === "moderator" ||
      !value.permissions ||
      value.permissions.length === 0,
    {
      message: "Custom permissions can only be assigned to moderators.",
      path: ["permissions"],
    },
  );

export const listOrganizationMembershipsSchema = z
  .object({
    organizationId: objectIdSchema,
    memberType: z.enum(ORGANIZATION_MEMBER_TYPES).optional(),
    role: z.enum(ORGANIZATION_MEMBER_ROLES).optional(),
    status: membershipStatusSchema.optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const organizationMembershipIdSchema = z
  .object({
    id: objectIdSchema,
  })
  .strict();

export type CreateOrganizationMembershipInput = z.infer<
  typeof createOrganizationMembershipSchema
>;

export type UpdateOrganizationMembershipInput = z.infer<
  typeof updateOrganizationMembershipSchema
>;

export type ListOrganizationMembershipsInput = z.infer<
  typeof listOrganizationMembershipsSchema
>;
