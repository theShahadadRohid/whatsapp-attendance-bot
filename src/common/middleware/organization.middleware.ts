
import type { RequestHandler } from "express";
import { Types } from "mongoose";

import { AppError } from "../errors/app-error.js";

import type { AuthenticatedRequest } from "../../modules/auth/auth.types.js";

import { PlatformOrganizationModel } from "../../modules/platform/organizations/platform-organization.model.js";
import { OrganizationMembershipModel } from "../../modules/organizations/members/organization-membership.model.js";

export const requireOrganizationAccess: RequestHandler = async (
  req,
  _res,
  next,
) => {
  try {
    const authenticatedRequest = req as AuthenticatedRequest;
    const auth = authenticatedRequest.auth;

    if (!auth || auth.accountType !== "admin") {
      throw new AppError(
        "Admin authentication required.",
        401,
        "UNAUTHENTICATED",
      );
    }

    const organizationId = req.params.organizationId;

    if (
      typeof organizationId !== "string" ||
      !Types.ObjectId.isValid(organizationId)
    ) {
      throw new AppError(
        "Invalid organization ID.",
        400,
        "INVALID_ORGANIZATION_ID",
      );
    }

    const organization = await PlatformOrganizationModel.findById(
      organizationId,
    )
      .select("_id status")
      .lean();

    if (!organization) {
      throw new AppError(
        "Organization not found.",
        404,
        "ORGANIZATION_NOT_FOUND",
      );
    }

    if (organization.status !== "active") {
      throw new AppError(
        "This organization is not active.",
        403,
        "ORGANIZATION_INACTIVE",
      );
    }

    const membership = await OrganizationMembershipModel.findOne({
      organizationId: organization._id,
      memberType: "admin",
      memberId: auth.adminId,
      status: "active",
    })
      .select("_id role permissions")
      .lean();

    if (!membership) {
      throw new AppError(
        "You do not have access to this organization.",
        403,
        "ORGANIZATION_ACCESS_DENIED",
      );
    }

    authenticatedRequest.organization = {
      organizationId: organization._id.toString(),
      membershipId: membership._id.toString(),
      role: membership.role,
      permissions: membership.permissions ?? [],
    };

    next();
  } catch (error) {
    next(error);
  }
};
