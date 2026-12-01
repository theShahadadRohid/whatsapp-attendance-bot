
import type { RequestHandler } from "express";

import { AppError } from "../../../common/errors/app-error.js";
import type { AuthenticatedRequest } from "../../auth/auth.types.js";
import {
  createOrganizationMembershipSchema,
  listOrganizationMembershipsSchema,
  organizationMembershipIdSchema,
} from "./organization-membership.schema.js";
import {
  createOrganizationMembership,
  listOrganizationMemberships,
  updateOrganizationMembership,
} from "./organization-membership.service.js";

function getAdminId(req: Parameters<RequestHandler>[0]): string {
  const authenticatedRequest = req as AuthenticatedRequest;
  const user = authenticatedRequest.auth;

  if (!user || user.accountType !== "admin") {
    throw new AppError(
      "Admin authentication required.",
      401,
      "UNAUTHENTICATED",
    );
  }

  return user.adminId;
}

function getOrganizationId(req: Parameters<RequestHandler>[0]): string {
  const organizationId = req.params.organizationId as string;

  if (!organizationId) {
    throw new AppError(
      "Organization ID is required.",
      400,
      "INVALID_ORGANIZATION_ID",
    );
  }

  return organizationId;
}

export const createOrganizationMembershipController: RequestHandler =
  async (req, res, next) => {
    try {
      const adminId = getAdminId(req);
      const organizationId = getOrganizationId(req);

      const input = createOrganizationMembershipSchema.parse({
        ...req.body,
        organizationId,
      });

      const membership = await createOrganizationMembership(
        adminId,
        input,
      );

      res.status(201).json({
        success: true,
        message: "Organization membership created successfully.",
        data: { membership },
      });
    } catch (error) {
      next(error);
    }
  };

export const listOrganizationMembershipsController: RequestHandler =
  async (req, res, next) => {
    try {
      const adminId = getAdminId(req);
      const organizationId = getOrganizationId(req);

      const input = listOrganizationMembershipsSchema.parse({
        ...req.query,
        organizationId,
      });

      const result = await listOrganizationMemberships(adminId, input);

      res.status(200).json({
        success: true,
        message: "Organization memberships retrieved successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

export const updateOrganizationMembershipController: RequestHandler =
  async (req, res, next) => {
    try {
      const adminId = getAdminId(req);
      const organizationId = getOrganizationId(req);

      const { id: membershipId } =
        organizationMembershipIdSchema.parse({
          id: req.params.membershipId,
        });

      const membership = await updateOrganizationMembership(
        adminId,
        organizationId,
        membershipId,
        req.body,
      );

      res.status(200).json({
        success: true,
        message: "Organization membership updated successfully.",
        data: { membership },
      });
    } catch (error) {
      next(error);
    }
  };
