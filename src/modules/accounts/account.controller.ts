
import type { RequestHandler } from "express";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import type { AuthenticatedRequest } from "../auth/auth.types.js";

import {
  getMyAccountProfile,
  updateMyAccountProfile,
} from "./account.service.js";
import type { UpdateAccountProfileInput } from "./account.schema.js";

export const getMyAccountProfileController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;
    const user = authenticatedReq.auth;

    if (!user || user.accountType !== "admin") {
      throw new AppError(
        ERROR_MESSAGES.UNAUTHENTICATED,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    const result = await getMyAccountProfile(user.adminId);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: "Your account profile was retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyAccountProfileController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;
    const user = authenticatedReq.auth;

    if (!user || user.accountType !== "admin") {
      throw new AppError(
        ERROR_MESSAGES.UNAUTHENTICATED,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    const result = await updateMyAccountProfile(
      user.adminId,
      req.body as UpdateAccountProfileInput,
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: "Your account profile was updated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
