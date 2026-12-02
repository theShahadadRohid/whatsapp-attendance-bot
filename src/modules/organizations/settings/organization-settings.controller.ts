
import type { RequestHandler } from "express";

import { AppError } from "../../../common/errors/app-error.js";
import { ERROR_CODES } from "../../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../../common/errors/error-status.js";

import type { AuthenticatedRequest } from "../../auth/auth.types.js";

import {
  organizationSettingsIdSchema,
  updateOrganizationSettingsSchema,
} from "./organization-settings.schema.js";

import {
  getOrganizationSettings,
  updateOrganizationSettings,
} from "./organization-settings.service.js";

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
  const organizationId = req.params.organizationId;

  if (typeof organizationId !== "string" || !organizationId) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_ID,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_ID,
    );
  }

  return organizationSettingsIdSchema.parse({
    organizationId,
  }).organizationId;
}

export const getOrganizationSettingsController: RequestHandler =
  async (req, res, next) => {
    try {
      const adminId = getAdminId(req);
      const organizationId = getOrganizationId(req);

      const result = await getOrganizationSettings(
        adminId,
        organizationId,
      );

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Organization settings retrieved successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

export const updateOrganizationSettingsController: RequestHandler =
  async (req, res, next) => {
    try {
      const adminId = getAdminId(req);
      const organizationId = getOrganizationId(req);

      const input = updateOrganizationSettingsSchema.parse(req.body);

      const result = await updateOrganizationSettings(
        adminId,
        organizationId,
        input,
      );

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Organization settings updated successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
