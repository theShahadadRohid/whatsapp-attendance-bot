
import { Types } from "mongoose";

import { AppError } from "../../../common/errors/app-error.js";
import { ERROR_CODES } from "../../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../../common/errors/error-status.js";
import { hasOrganizationPermission } from "../../../constants/permissions.js";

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

type MembershipManagementPermission =
  | "organization.members.view"
  | "organization.members.manage";

async function assertOrganizationPermission(
  organizationId: string,
  adminId: string,
  requiredPermission: MembershipManagementPermission,
) {
  const admin = await AdminModel.findOne({
    _id: adminId,
    role: "manager",
    isActive: true,
  })
    .select("_id role isActive")
    .lean();

  if (!admin) {
    throw new AppError(
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  const membership = await OrganizationMembershipModel.findOne({
    organizationId,
    memberType: "admin",
    memberId: adminId,
    status: "active",
  })
    .select("_id role permissions")
    .lean();

  if (
    !membership ||
    !hasOrganizationPermission(
      membership.role,
      membership.permissions ?? [],
      requiredPermission,
    )
  ) {
    throw new AppError(
      ERROR_MESSAGES.PERMISSION_DENIED,
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.PERMISSION_DENIED,
    );
  }

  return membership;
}

async function getOrganizationOrThrow(organizationId: string) {
  if (!Types.ObjectId.isValid(organizationId)) {
    throw new AppError(
      "Invalid organization ID.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_ID,
    );
  }

  const organization = await PlatformOrganizationModel.findById(
    organizationId,
  ).lean();

  if (!organization) {
    throw new AppError(
      ERROR_MESSAGES.ORGANIZATION_NOT_FOUND,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.ORGANIZATION_NOT_FOUND,
    );
  }

  return organization;
}

async function assertMemberExists(
  organizationId: string,
  memberType: OrganizationMemberType,
  memberId: string,
) {
  if (!Types.ObjectId.isValid(memberId)) {
    throw new AppError(
      "Invalid member ID.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_ID,
    );
  }

  if (memberType === "admin") {
    const admin = await AdminModel.findOne({
      _id: memberId,
      role: "manager",
      isActive: true,
    })
      .select("_id role isActive")
      .lean();

    if (!admin) {
      throw new AppError(
        "Active admin account not found.",
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    return;
  }

  const employee = await EmployeeModel.findOne({
    _id: memberId,
    organizationId,
  })
    .select("_id isActive")
    .lean();

  if (!employee || !employee.isActive) {
    throw new AppError(
      "Active employee account not found.",
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.EMPLOYEE_NOT_FOUND,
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
      HTTP_STATUS.CONFLICT,
      ERROR_CODES.DUPLICATE_RESOURCE,
    );
  }

  throw error;
}

export async function createOrganizationMembership(
  adminId: string,
  input: CreateOrganizationMembershipInput,
) {
  const organization = await getOrganizationOrThrow(input.organizationId);

  if (organization.status !== "active") {
    throw new AppError(
      "Members cannot be added to an inactive organization.",
      HTTP_STATUS.CONFLICT,
      ERROR_CODES.CONFLICT,
    );
  }

  const actorMembership = await assertOrganizationPermission(
    input.organizationId,
    adminId,
    "organization.members.manage",
  );

  // Only the owner can add another admin account.
  if (
    input.memberType === "admin" &&
    actorMembership.role !== "owner"
  ) {
    throw new AppError(
      "Only the organization owner can add other admin accounts.",
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.PERMISSION_DENIED,
    );
  }

  if (
    input.memberType === "admin" &&
    input.role !== "moderator" &&
    input.permissions?.length
  ) {
    throw new AppError(
      "Custom permissions can only be assigned to moderators.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
    );
  }

  await assertMemberExists(
    input.organizationId,
    input.memberType,
    input.memberId,
  );

  try {
    const membershipData =
      input.memberType === "admin"
        ? {
            organizationId: input.organizationId,
            memberType: "admin" as const,
            memberId: input.memberId,
            role: input.role,
            permissions:
              input.role === "moderator"
                ? (input.permissions ?? [])
                : [],
            status: input.status ?? "active",
          }
        : {
            organizationId: input.organizationId,
            memberType: "employee" as const,
            memberId: input.memberId,
            role: "employee" as const,
            permissions: [],
            status: input.status ?? "active",
          };

    const membership =
      await OrganizationMembershipModel.create(membershipData);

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

  await assertOrganizationPermission(
    input.organizationId,
    adminId,
    "organization.members.view",
  );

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

  const adminIds = memberships
    .filter((membership) => membership.memberType === "admin")
    .map((membership) => membership.memberId);

  const employeeIds = memberships
    .filter((membership) => membership.memberType === "employee")
    .map((membership) => membership.memberId);

  // Fetch only regular platform admin accounts.
  const [admins, employees] = await Promise.all([
    AdminModel.find({
      _id: { $in: adminIds },
      role: "manager",
    })
      .select("fullName email role isActive")
      .lean(),

    EmployeeModel.find({
      _id: { $in: employeeIds },
      organizationId: input.organizationId,
    })
      .select(
        "fullName employeeCode designation officialEmail phoneNumber isActive",
      )
      .lean(),
  ]);

  const adminMap = new Map(
    admins.map((admin) => [admin._id.toString(), admin] as const),
  );

  const employeeMap = new Map(
    employees.map((employee) => [
      employee._id.toString(),
      employee,
    ] as const),
  );

  const members = memberships.map((membership) => {
    const memberId = membership.memberId.toString();

    const member =
      membership.memberType === "admin"
        ? (adminMap.get(memberId) ?? null)
        : (employeeMap.get(memberId) ?? null);

    return {
      ...membership,
      member,
    };
  });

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
  const organization = await getOrganizationOrThrow(organizationId);

  if (organization.status !== "active") {
    throw new AppError(
      "Memberships cannot be modified in an inactive organization.",
      HTTP_STATUS.CONFLICT,
      ERROR_CODES.CONFLICT,
    );
  }

  const actorMembership = await assertOrganizationPermission(
    organizationId,
    adminId,
    "organization.members.manage",
  );

  if (!Types.ObjectId.isValid(membershipId)) {
    throw new AppError(
      "Invalid membership ID.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_ID,
    );
  }

  const target = await OrganizationMembershipModel.findOne({
    _id: membershipId,
    organizationId,
  });

  if (!target) {
    throw new AppError(
      "Organization membership not found.",
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
    );
  }

  // The owner membership cannot be changed through this endpoint.
  if (target.memberType === "admin" && target.role === "owner") {
    throw new AppError(
      "The organization owner membership cannot be changed here.",
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.PERMISSION_DENIED,
    );
  }

  const actorIsOwner = actorMembership.role === "owner";

  // Only the owner can manage other admin memberships.
  if (!actorIsOwner && target.memberType === "admin") {
    throw new AppError(
      "Only the organization owner can manage other admin memberships.",
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.PERMISSION_DENIED,
    );
  }

  if (input.role !== undefined) {
    if (
      target.memberType === "admin" &&
      !["admin", "moderator"].includes(input.role)
    ) {
      throw new AppError(
        "Invalid role for an admin membership.",
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    if (
      target.memberType === "employee" &&
      input.role !== "employee"
    ) {
      throw new AppError(
        "Employee memberships must use the employee role.",
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }
  }

  const nextRole = input.role ?? target.role;

  if (
    input.permissions?.length &&
    (target.memberType !== "admin" || nextRole !== "moderator")
  ) {
    throw new AppError(
      "Custom permissions can only be assigned to moderators.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
    );
  }

  // Admin memberships cannot retain moderator-specific permissions.
  if (
    target.memberType === "admin" &&
    nextRole !== "moderator"
  ) {
    target.permissions = [];
  }

  if (input.role !== undefined) {
    target.role = input.role;
  }

  if (
    input.permissions !== undefined &&
    target.memberType === "admin" &&
    nextRole === "moderator"
  ) {
    target.permissions = input.permissions;
  }

  if (input.status !== undefined) {
    target.status = input.status;
  }

  await target.save();

  return target.toObject();
}
