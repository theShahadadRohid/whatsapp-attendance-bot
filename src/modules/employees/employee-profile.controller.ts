import type { RequestHandler } from "express";

import type { AuthenticatedRequest } from "../auth/auth.types.js";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import {
  removeEmployeeProfilePhoto,
  updateEmployeeProfile,
  uploadEmployeeProfilePhoto,
} from "./employee-profile.service.js";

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

export const uploadEmployeeProfilePhotoController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;
    const employeeId = getEmployeeId(authenticatedReq);

    if (!req.file) {
      throw new AppError(
        "Please select a profile photo to upload.",
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const profilePhoto = await uploadEmployeeProfilePhoto(
      employeeId,
      req.file.buffer,
    );

    res.status(HTTP_STATUS.OK).json({
      message: "Profile photo updated successfully.",
      data: {
        profilePhoto,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const removeEmployeeProfilePhotoController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;

    const result = await removeEmployeeProfilePhoto(
      getEmployeeId(authenticatedReq),
    );

    res.status(HTTP_STATUS.OK).json({
      message: "Profile photo removed successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};