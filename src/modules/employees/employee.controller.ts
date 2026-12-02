
import type { RequestHandler } from "express";

import type { AuthenticatedRequest } from "../auth/auth.types.js";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import {
  createEmployee,
  deactivateEmployee,
  getEmployeeById,
  listEmployees,
  resetEmployeePassword,
  updateEmployee,
} from "./employee.service.js";

function getAdminId(req: AuthenticatedRequest): string {
  const auth = req.auth;

  if (!auth || auth.accountType !== "admin") {
    throw new AppError(
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  return auth.adminId;
}

function getOrganizationId(req: AuthenticatedRequest): string {
  const organizationId = req.params.organizationId;

  if (typeof organizationId !== "string" || !organizationId) {
    throw new AppError(
      ERROR_MESSAGES.ORGANIZATION_NOT_FOUND,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.ORGANIZATION_NOT_FOUND,
    );
  }

  return organizationId;
}

export const createEmployeeController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;

    const employee = await createEmployee(
      getOrganizationId(authenticatedReq),
      getAdminId(authenticatedReq),
      req.body,
    );

    res.status(HTTP_STATUS.CREATED).json({
      message: "Employee created successfully.",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

export const listEmployeesController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;

    const includeInactive = req.query.includeInactive === "true";

    if (
      req.query.includeInactive !== undefined &&
      req.query.includeInactive !== "true" &&
      req.query.includeInactive !== "false"
    ) {
      throw new AppError(
        ERROR_MESSAGES.VALIDATION_ERROR,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const limit =
      req.query.limit === undefined ? 20 : Number(req.query.limit);

    const skip =
      req.query.skip === undefined ? 0 : Number(req.query.skip);

    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100 ||
      !Number.isInteger(skip) ||
      skip < 0
    ) {
      throw new AppError(
        ERROR_MESSAGES.VALIDATION_ERROR,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const result = await listEmployees(
      getOrganizationId(authenticatedReq),
      getAdminId(authenticatedReq),
      {
        includeInactive,
        limit,
        skip,
      },
    );

    res.status(HTTP_STATUS.OK).json({
      message: "Employees retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;

    const employee = await getEmployeeById(
      getOrganizationId(authenticatedReq),
      getAdminId(authenticatedReq),
      req.params.id as string,
    );

    res.status(HTTP_STATUS.OK).json({
      message: "Employee retrieved successfully.",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

export const updateEmployeeController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;

    const employee = await updateEmployee(
      getOrganizationId(authenticatedReq),
      getAdminId(authenticatedReq),
      req.params.id as string,
      req.body,
    );

    res.status(HTTP_STATUS.OK).json({
      message: "Employee updated successfully.",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

export const resetEmployeePasswordController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;

    const result = await resetEmployeePassword(
      getOrganizationId(authenticatedReq),
      getAdminId(authenticatedReq),
      req.params.id as string,
      req.body.temporaryPassword,
    );

    res.status(HTTP_STATUS.OK).json({
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

export const deactivateEmployeeController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;

    const employee = await deactivateEmployee(
      getOrganizationId(authenticatedReq),
      getAdminId(authenticatedReq),
      req.params.id as string,
    );

    res.status(HTTP_STATUS.OK).json({
      message: "Employee deactivated successfully.",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};
