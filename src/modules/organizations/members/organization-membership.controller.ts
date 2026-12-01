
import type { RequestHandler } from "express";

import { AppError } from "../../../common/errors/app-error.js";
import { ERROR_CODES } from "../../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../../common/errors/error-status.js";

import type { AuthenticatedRequest } from "../../auth/auth.types.js";

import {
  createOrganizationMembershipSchema,
  listOrganizationMembershipsSchema,
  organizationMembershipIdSchema,
  updateOrganizationMembershipSchema,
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
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  return user.adminId;
}

function getOrganizationId(req: Parameters<RequestHandler>[0]): string {
  const organizationId = req.params.organizationId as string | undefined;

  if (!organizationId) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_ID,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_ID,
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

      res.status(HTTP_STATUS.CREATED).json({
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

      res.status(HTTP_STATUS.OK).json({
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

      const input = updateOrganizationMembershipSchema.parse(req.body);

      const membership = await updateOrganizationMembership(
        adminId,
        organizationId,
        membershipId,
        input,
      );

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Organization membership updated successfully.",
        data: { membership },
      });
    } catch (error) {
      next(error);
    }
  };
