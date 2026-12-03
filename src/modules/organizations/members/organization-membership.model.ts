
import { Schema, model, type InferSchemaType } from "mongoose";

import { ORGANIZATION_PERMISSIONS } from "../../../constants/permissions.js";

export const ORGANIZATION_MEMBER_TYPES = [
  "admin",
  "employee",
] as const;

export const ORGANIZATION_MEMBER_ROLES = [
  "owner",
  "admin",
  "moderator",
  "employee",
] as const;

export const ORGANIZATION_MEMBERSHIP_STATUSES = [
  "active",
  "inactive",
] as const;

const organizationMembershipSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    memberType: {
      type: String,
      enum: ORGANIZATION_MEMBER_TYPES,
      required: true,
    },

    memberId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    role: {
      type: String,
      enum: ORGANIZATION_MEMBER_ROLES,
      required: true,
    },

    permissions: {
      type: [
        {
          type: String,
          enum: ORGANIZATION_PERMISSIONS,
        },
      ],
      default: [],
    },

    status: {
      type: String,
      enum: ORGANIZATION_MEMBERSHIP_STATUSES,
      required: true,
      default: "active",
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "organization_memberships",
  },
);

// Prevent duplicate memberships in the same organization.
organizationMembershipSchema.index(
  {
    organizationId: 1,
    memberType: 1,
    memberId: 1,
  },
  {
    unique: true,
    name: "unique_organization_membership",
  },
);

// An employee can belong to only one organization.
organizationMembershipSchema.index(
  {
    memberId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      memberType: "employee",
    },
    name: "unique_employee_organization_membership",
  },
);

// An organization can have only one owner membership.
organizationMembershipSchema.index(
  {
    organizationId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      memberType: "admin",
      role: "owner",
    },
    name: "unique_organization_owner",
  },
);

// Efficiently find active memberships for an account.
organizationMembershipSchema.index(
  {
    memberType: 1,
    memberId: 1,
    status: 1,
  },
  {
    name: "member_membership_lookup",
  },
);

// Improve organization member listing and newest-first sorting.
organizationMembershipSchema.index(
  {
    organizationId: 1,
    createdAt: -1,
  },
  {
    name: "organization_membership_org_created_at",
  },
);

// Enforce valid role, status, and permission combinations.
organizationMembershipSchema.pre("validate", function () {
  if (
    this.memberType === "employee" &&
    this.role !== "employee"
  ) {
    this.invalidate(
      "role",
      "Employee memberships must use the employee role.",
    );
  }

  if (
    this.memberType === "employee" &&
    this.permissions.length > 0
  ) {
    this.invalidate(
      "permissions",
      "Employee memberships cannot have organization permissions.",
    );
  }

  if (
    this.memberType === "admin" &&
    this.role === "employee"
  ) {
    this.invalidate(
      "role",
      "Admin memberships cannot use the employee role.",
    );
  }

  if (
    this.memberType === "admin" &&
    this.role !== "moderator" &&
    this.permissions.length > 0
  ) {
    this.invalidate(
      "permissions",
      "Only moderator memberships can have custom permissions.",
    );
  }

  if (
    this.memberType === "admin" &&
    this.role === "owner" &&
    this.status !== "active"
  ) {
    this.invalidate(
      "status",
      "The organization owner membership must remain active.",
    );
  }
});

export type OrganizationMembership = InferSchemaType<
  typeof organizationMembershipSchema
>;

export type OrganizationMemberType =
  (typeof ORGANIZATION_MEMBER_TYPES)[number];

export type OrganizationMemberRole =
  (typeof ORGANIZATION_MEMBER_ROLES)[number];

export type OrganizationMembershipStatus =
  (typeof ORGANIZATION_MEMBERSHIP_STATUSES)[number];

export const OrganizationMembershipModel = model(
  "OrganizationMembership",
  organizationMembershipSchema,
);
