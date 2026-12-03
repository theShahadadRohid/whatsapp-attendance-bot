import type { RequestHandler } from "express";

import {
  loginAdmin,
  loginEmployee,
  getAdminOrganizations,
  changeEmployeePassword,
  logoutAdmin,
  logoutEmployee,
  changeAdminPassword,
  getEmployeeAttendanceLocation,
} from "./auth.service.js";

import type { AuthenticatedRequest } from "./auth.types.js";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import { getEmployeeByEmployeeId } from "../employees/employee.service.js";
import { getMyAccountProfile } from "../accounts/account.service.js";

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

    const [admin, organizations] = await Promise.all([
      getMyAccountProfile(user.adminId),
      getAdminOrganizations(user.adminId),
    ]);

    const activeOrganizationId =
      organizations.length === 1
        ? organizations.at(0)?.id ?? null
        : null;

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        ...admin,
        organizations,
        activeOrganizationId,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logoutAdminController: RequestHandler = async (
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

    const result = await logoutAdmin(user.adminId);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const logoutEmployeeController: RequestHandler = async (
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

    const result = await logoutEmployee(user.employeeId);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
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

    const attendanceLocation =
      await getEmployeeAttendanceLocation(employee);

    res.status(HTTP_STATUS.OK).json({
      success: true,
data: {
  id: employee._id.toString(),
  employeeCode: employee.employeeCode,
  fullName: employee.fullName,
  nickname: employee.nickname ?? null,
  officialEmail: employee.officialEmail,
  profilePhoto: employee.profilePhoto
    ? {
        url: employee.profilePhoto.url,
      }
    : null,
  designation: employee.designation,
  phoneNumber: employee.phoneNumber,
  attendanceLocation,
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

export const changeAdminPasswordController: RequestHandler = async (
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

    const result = await changeAdminPassword(user.adminId, req.body);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};