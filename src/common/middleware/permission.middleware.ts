
import type { RequestHandler } from "express";

import { AppError } from "../errors/app-error.js";
import type { AuthenticatedRequest } from "../../modules/auth/auth.types.js";

import type { OrganizationPermission } from "../../constants/permissions.js";

export function requireOrganizationPermission(
  permission: OrganizationPermission,
): RequestHandler {
  return (req, _res, next) => {
    const authenticatedRequest = req as AuthenticatedRequest;
    const organization = authenticatedRequest.organization;

    if (!organization) {
      next(
        new AppError(
          "Organization access has not been verified.",
          403,
          "ORGANIZATION_ACCESS_DENIED",
        ),
      );
      return;
    }

    // Owners and admins have all organization permissions.
    if (
      organization.role === "owner" ||
      organization.role === "admin"
    ) {
      next();
      return;
    }

    // Moderators receive only explicitly assigned permissions.
    if (
      organization.role === "moderator" &&
      organization.permissions.includes(permission)
    ) {
      next();
      return;
    }

    next(
      new AppError(
        "You do not have permission to perform this action.",
        403,
        "PERMISSION_DENIED",
      ),
    );
  };
}
