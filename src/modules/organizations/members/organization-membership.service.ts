
import { Types } from "mongoose";

import { AppError } from "../../../common/errors/app-error.js";
import { AdminModel } from "../../auth/admin.model.js";
import { EmployeeModel } from "../../employees/employee.model.js";
import { PlatformOrganizationModel } from "../../platform/organizations/platform-organization.model.js";
import {
  OrganizationMembershipModel,
  type OrganizationMemberType,
} from "./organization-membership.model.js";
import type {
  CreateOrganizationMembershipInput,
  UpdateOrganizationMembershipInput,
  ListOrganizationMembershipsInput,
} from "./organization-membership.schema.js";

async function assertOrganizationAdminAccess(
  organizationId: string,
  adminId: string,
) {
  const membership = await OrganizationMembershipModel.findOne({
    organizationId,
    memberType: "admin",
    memberId: adminId,
    status: "active",
    role: { $in: ["owner", "admin"] },
  }).lean();

  if (!membership) {
    throw new AppError(
      "You do not have permission to manage this organization's members.",
      403,
      "ORGANIZATION_PERMISSION_DENIED",
    );
  }

  return membership;
}

async function getOrganizationOrThrow(organizationId: string) {
  if (!Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID.", 400, "INVALID_ORGANIZATION_ID");
  }

  const organization = await PlatformOrganizationModel.findById(
    organizationId,
  ).lean();

  if (!organization) {
    throw new AppError("Organization not found.", 404, "ORGANIZATION_NOT_FOUND");
  }

  return organization;
}

async function assertMemberExists(
  memberType: OrganizationMemberType,
  memberId: string,
) {
  if (!Types.ObjectId.isValid(memberId)) {
    throw new AppError("Invalid member ID.", 400, "INVALID_MEMBER_ID");
  }

  if (memberType === "admin") {
    const admin = await AdminModel.findById(memberId)
      .select("_id isActive")
      .lean();

    if (!admin || !admin.isActive) {
      throw new AppError(
        "Active admin account not found.",
        404,
        "ADMIN_NOT_FOUND",
      );
    }

    return;
  }

  const employee = await EmployeeModel.findById(memberId)
    .select("_id isActive")
    .lean();

  if (!employee || !employee.isActive) {
    throw new AppError(
      "Active employee account not found.",
      404,
      "EMPLOYEE_NOT_FOUND",
    );
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function handleDuplicateMembershipError(error: unknown): never {
  if (isDuplicateKeyError(error)) {
    throw new AppError(
      "This account already has a conflicting organization membership.",
      409,
      "ORGANIZATION_MEMBERSHIP_CONFLICT",
    );
  }

  throw error;
}

export async function createOrganizationMembership(
  adminId: string,
  input: CreateOrganizationMembershipInput,
) {
  const organization = await getOrganizationOrThrow(input.organizationId);

  await assertOrganizationAdminAccess(input.organizationId, adminId);

  if (organization.status !== "active") {
    throw new AppError(
      "Members cannot be added to an inactive organization.",
      409,
      "ORGANIZATION_NOT_ACTIVE",
    );
  }

  if (input.memberType === "admin" && input.role === "owner") {
    throw new AppError(
      "The organization owner must be assigned during organization creation.",
      403,
      "OWNER_ASSIGNMENT_NOT_ALLOWED",
    );
  }

  if (
    input.memberType === "admin" &&
    input.role !== "moderator" &&
    input.permissions?.length
  ) {
    throw new AppError(
      "Custom permissions can only be assigned to moderators.",
      400,
      "CUSTOM_PERMISSIONS_NOT_ALLOWED",
    );
  }

  await assertMemberExists(input.memberType, input.memberId);

  try {
    const membership = await OrganizationMembershipModel.create({
      organizationId: input.organizationId,
      memberType: input.memberType,
      memberId: input.memberId,
      role: input.role,
      permissions:
        input.memberType === "admin" && input.role === "moderator"
          ? (input.permissions ?? [])
          : [],
      status: input.status ?? "active",
    });

    return membership.toObject();
  } catch (error) {
    handleDuplicateMembershipError(error);
  }
}

export async function listOrganizationMemberships(
  adminId: string,
  input: ListOrganizationMembershipsInput,
) {
  await getOrganizationOrThrow(input.organizationId);
  await assertOrganizationAdminAccess(input.organizationId, adminId);

  const filter = {
    organizationId: input.organizationId,
    ...(input.memberType ? { memberType: input.memberType } : {}),
    ...(input.role ? { role: input.role } : {}),
    ...(input.status ? { status: input.status } : {}),
  };

  const skip = (input.page - 1) * input.limit;

  const [memberships, total] = await Promise.all([
    OrganizationMembershipModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(input.limit)
      .lean(),

    OrganizationMembershipModel.countDocuments(filter),
  ]);

  const members = await Promise.all(
    memberships.map(async (membership) => {
      const member =
        membership.memberType === "admin"
          ? await AdminModel.findById(membership.memberId)
              .select("fullName email role isActive")
              .lean()
          : await EmployeeModel.findById(membership.memberId)
              .select(
                "fullName employeeCode designation officialEmail phoneNumber isActive",
              )
              .lean();

      return {
        ...membership,
        member: member ?? null,
      };
    }),
  );

  return {
    memberships: members,
    pagination: {
      page: input.page,
      limit: input.limit,
      total,
      totalPages: Math.ceil(total / input.limit),
    },
  };
}

export async function updateOrganizationMembership(
  adminId: string,
  organizationId: string,
  membershipId: string,
  input: UpdateOrganizationMembershipInput,
) {
  await getOrganizationOrThrow(organizationId);

  const actorMembership = await assertOrganizationAdminAccess(
    organizationId,
    adminId,
  );

  if (!Types.ObjectId.isValid(membershipId)) {
    throw new AppError(
      "Invalid membership ID.",
      400,
      "INVALID_MEMBERSHIP_ID",
    );
  }

  const target = await OrganizationMembershipModel.findOne({
    _id: membershipId,
    organizationId,
  });

  if (!target) {
    throw new AppError(
      "Organization membership not found.",
      404,
      "ORGANIZATION_MEMBERSHIP_NOT_FOUND",
    );
  }

  if (target.memberType === "admin" && target.role === "owner") {
    throw new AppError(
      "The organization owner membership cannot be changed here.",
      403,
      "OWNER_MEMBERSHIP_PROTECTED",
    );
  }

  const actorIsOwner = actorMembership.role === "owner";

  if (
    !actorIsOwner &&
    target.memberType === "admin"
  ) {
    throw new AppError(
      "Only the organization owner can manage other admin memberships.",
      403,
      "ADMIN_MEMBERSHIP_MANAGEMENT_DENIED",
    );
  }

  if (input.role !== undefined) {
    if (
      target.memberType === "admin" &&
      !["admin", "moderator"].includes(input.role)
    ) {
      throw new AppError(
        "Invalid role for an admin membership.",
        400,
        "INVALID_MEMBERSHIP_ROLE",
      );
    }

    if (
      target.memberType === "employee" &&
      input.role !== "employee"
    ) {
      throw new AppError(
        "Employee memberships must use the employee role.",
        400,
        "INVALID_MEMBERSHIP_ROLE",
      );
    }
  }

  const nextRole = input.role ?? target.role;

  if (
    input.permissions !== undefined &&
    (target.memberType !== "admin" || nextRole !== "moderator")
  ) {
    throw new AppError(
      "Custom permissions can only be assigned to moderators.",
      400,
      "CUSTOM_PERMISSIONS_NOT_ALLOWED",
    );
  }

  if (
    target.memberType === "admin" &&
    nextRole !== "moderator" &&
    input.permissions === undefined &&
    target.permissions.length > 0
  ) {
    target.permissions = [];
  }

  if (input.role !== undefined) {
    target.role = input.role;
  }

  if (input.permissions !== undefined) {
    target.permissions = input.permissions;
  }

  if (input.status !== undefined) {
    target.status = input.status;
  }

  await target.save();

  return target.toObject();
}
