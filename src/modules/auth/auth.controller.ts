
import type { RequestHandler } from "express";

import {
  loginAdmin,
  loginEmployee,
  getAdminOrganizations,
  changeEmployeePassword,
  resetEmployeePasswordByOrganizationAdmin,
} from "./auth.service.js";

import type { AuthenticatedRequest } from "./auth.types.js";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import { getEmployeeByEmployeeId } from "../employees/employee.service.js";

export const login: RequestHandler = async (req, res, next) => {
  try {
    const result = await loginAdmin(req.body);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const employeeLogin: RequestHandler = async (req, res, next) => {
  try {
    const result = await loginEmployee(req.body);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentAdmin: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;
    const user = authenticatedReq.auth;

    if (!user || user.accountType !== "admin") {
      throw new AppError(
        "Authentication required.",
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    const organizations = await getAdminOrganizations(user.adminId);

    const activeOrganizationId =
      organizations.length === 1
        ? organizations.at(0)?.id ?? null
        : null;

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        id: user.adminId,
        role: user.role,
        organizations,
        activeOrganizationId,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentEmployee: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;
    const user = authenticatedReq.auth;

    if (!user || user.accountType !== "employee") {
      throw new AppError(
        "Employee authentication required.",
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    const employee = await getEmployeeByEmployeeId(user.employeeId);

    if (!employee.isActive) {
      throw new AppError(
        "Your employee account is inactive.",
        HTTP_STATUS.FORBIDDEN,
        ERROR_CODES.EMPLOYEE_INACTIVE,
      );
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        id: employee._id.toString(),
        employeeCode: employee.employeeCode,
        fullName: employee.fullName,
        designation: employee.designation,
        officialEmail: employee.officialEmail,
        phoneNumber: employee.phoneNumber,
        employmentType: employee.employmentType,
        ...(employee.employmentType === "remote" && employee.homeLocation
          ? {
              homeLocation: {
                latitude: employee.homeLocation.latitude,
                longitude: employee.homeLocation.longitude,
              },
            }
          : {}),
        department: employee.department,
        mustChangePassword: employee.mustChangePassword,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const changeEmployeePasswordController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as AuthenticatedRequest;
    const user = authenticatedReq.auth;

    if (!user || user.accountType !== "employee") {
      throw new AppError(
        "Employee authentication required.",
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    const result = await changeEmployeePassword(
      user.employeeId,
      req.body,
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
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
    const user = authenticatedReq.auth;

    const organizationId = req.params.organizationId;
    const employeeId = req.params.employeeId;

    if (!user || user.accountType !== "admin") {
      throw new AppError(
        "Admin authentication required.",
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    if (
      typeof organizationId !== "string" ||
      typeof employeeId !== "string"
    ) {
      throw new AppError(
        "Invalid organization or employee ID.",
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.INVALID_ID,
      );
    }

    const result = await resetEmployeePasswordByOrganizationAdmin(
      organizationId,
      employeeId,
      user.adminId,
      req.body.temporaryPassword,
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
