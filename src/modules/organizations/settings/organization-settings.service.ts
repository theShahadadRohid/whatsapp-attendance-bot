
import { Types } from "mongoose";

import { AppError } from "../../../common/errors/app-error.js";
import { ERROR_CODES } from "../../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../../common/errors/error-status.js";
import { hasOrganizationPermission } from "../../../constants/permissions.js";

import { AdminModel } from "../../auth/admin.model.js";
import { PlatformOrganizationModel } from "../../platform/organizations/platform-organization.model.js";
import { OrganizationMembershipModel } from "../members/organization-membership.model.js";

import type { UpdateOrganizationSettingsInput } from "./organization-settings.schema.js";

type SettingsPermission =
  | "organization.settings.view"
  | "organization.settings.manage";

async function assertOrganizationSettingsPermission(
  organizationId: string,
  adminId: string,
  requiredPermission: SettingsPermission,
) {
  if (
    !Types.ObjectId.isValid(organizationId) ||
    !Types.ObjectId.isValid(adminId)
  ) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_ID,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_ID,
    );
  }

  const [organization, admin] = await Promise.all([
    PlatformOrganizationModel.findById(organizationId)
      .select("_id status settings")
      .lean(),

    AdminModel.findById(adminId)
      .select("_id isActive")
      .lean(),
  ]);

  if (!organization) {
    throw new AppError(
      ERROR_MESSAGES.ORGANIZATION_NOT_FOUND,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.ORGANIZATION_NOT_FOUND,
    );
  }

  if (!admin || !admin.isActive) {
    throw new AppError(
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  if (organization.status !== "active") {
    throw new AppError(
      "This organization is not active.",
      HTTP_STATUS.CONFLICT,
      ERROR_CODES.CONFLICT,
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

  return organization;
}

export async function getOrganizationSettings(
  adminId: string,
  organizationId: string,
) {
  const organization = await assertOrganizationSettingsPermission(
    organizationId,
    adminId,
    "organization.settings.view",
  );

  return {
    organizationId: organization._id,
    settings: organization.settings,
  };
}

export async function updateOrganizationSettings(
  adminId: string,
  organizationId: string,
  input: UpdateOrganizationSettingsInput,
) {
  await assertOrganizationSettingsPermission(
    organizationId,
    adminId,
    "organization.settings.manage",
  );

  const updates: Record<string, unknown> = {
    "settings.officeRadiusMeters": 40,
  };

  if (input.timezone !== undefined) {
    updates["settings.timezone"] = input.timezone;
  }

  if (input.currency !== undefined) {
    updates["settings.currency"] = input.currency;
  }

  if (input.officeLocation !== undefined) {
    updates["settings.officeLocation"] = input.officeLocation;
  }

  const organization = await PlatformOrganizationModel.findByIdAndUpdate(
    organizationId,
    { $set: updates },
    {
      new: true,
      runValidators: true,
    },
  )
    .select("_id settings")
    .lean();

  if (!organization) {
    throw new AppError(
      ERROR_MESSAGES.ORGANIZATION_NOT_FOUND,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.ORGANIZATION_NOT_FOUND,
    );
  }

  return {
    organizationId: organization._id,
    settings: organization.settings,
  };
}
