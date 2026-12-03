
import type { RequestHandler } from "express";

import type { AuthenticatedRequest } from "../auth/auth.types.js";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import { updateEmployeeProfile } from "./employee-profile.service.js";

function getEmployeeId(req: AuthenticatedRequest): string {
  const auth = req.auth;

  if (!auth || auth.accountType !== "employee") {
    throw new AppError(
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  return auth.employeeId;
}

export const updateEmployeeProfileController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;

    const employee = await updateEmployeeProfile(
      getEmployeeId(authenticatedReq),
      req.body,
    );

    res.status(HTTP_STATUS.OK).json({
      message: "Profile updated successfully.",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};
