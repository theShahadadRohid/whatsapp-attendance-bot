
import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";

import { AppError } from "../errors/app-error.js";
import { ERROR_CODES } from "../errors/error-codes.js";
import { ERROR_MESSAGES } from "../errors/error-messages.js";
import { HTTP_STATUS } from "../errors/error-status.js";

import { env } from "../../config/env.js";
import { APP_NAME } from "../../constants/app.constants.js";

import {
  ADMIN_ROLES,
  AdminModel,
  type AdminRole,
} from "../../modules/auth/admin.model.js";

import { EmployeeModel } from "../../modules/employees/employee.model.js";
import type { AuthenticatedRequest } from "../../modules/auth/auth.types.js";
import { AUTH_TOKEN } from "../../constants/auth.constants.js";

interface AdminAccessTokenPayload extends JwtPayload {
  sub: string;
  accountType: "admin";
  role: AdminRole;
}

interface EmployeeAccessTokenPayload extends JwtPayload {
  sub: string;
  accountType: "employee";
  role: "employee";
  tokenVersion: number;
}

function getBearerToken(authorization?: string): string {
  const prefix = AUTH_TOKEN.AUTHORIZATION_PREFIX;

  if (!authorization?.startsWith(prefix)) {
    throw new AppError(
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  const token = authorization.slice(prefix.length).trim();

  if (!token) {
    throw new AppError(
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  return token;
}

function verifyAccessToken(token: string): string | JwtPayload {
  return jwt.verify(token, env.JWT_SECRET, {
    issuer: APP_NAME,
    audience: APP_NAME,
  });
}

function isAdminPayload(
  decoded: string | JwtPayload,
): decoded is AdminAccessTokenPayload {
  return (
    typeof decoded !== "string" &&
    typeof decoded.sub === "string" &&
    Types.ObjectId.isValid(decoded.sub) &&
    decoded.accountType === "admin" &&
    typeof decoded.role === "string" &&
    ADMIN_ROLES.includes(decoded.role as AdminRole)
  );
}

function isEmployeePayload(
  decoded: string | JwtPayload,
): decoded is EmployeeAccessTokenPayload {
  return (
    typeof decoded !== "string" &&
    typeof decoded.sub === "string" &&
    decoded.accountType === "employee" &&
    decoded.role === "employee" &&
    Number.isInteger(decoded.tokenVersion)
  );
}

// Admin authentication
export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const token = getBearerToken(req.headers.authorization);
    const decoded = verifyAccessToken(token);

    if (!isAdminPayload(decoded)) {
      throw new AppError(
        ERROR_MESSAGES.INVALID_TOKEN,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.INVALID_TOKEN,
      );
    }

    const admin = await AdminModel.findById(decoded.sub)
      .select("isActive role")
      .lean();

    if (!admin || !admin.isActive) {
      throw new AppError(
        ERROR_MESSAGES.UNAUTHENTICATED,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    if (!ADMIN_ROLES.includes(admin.role as AdminRole)) {
      throw new AppError(
        ERROR_MESSAGES.INVALID_TOKEN,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.INVALID_TOKEN,
      );
    }

    const authenticatedReq = req as AuthenticatedRequest;

    authenticatedReq.auth = {
      accountType: "admin",
      adminId: decoded.sub,
      role: admin.role as AdminRole,
    };

    next();
  } catch (error) {
    next(error);
  }
};

// Employee authentication
export const requireEmployeeAuth: RequestHandler = async (
  req,
  _res,
  next,
) => {
  try {
    const token = getBearerToken(req.headers.authorization);
    const decoded = verifyAccessToken(token);

    if (
      !isEmployeePayload(decoded) ||
      !Types.ObjectId.isValid(decoded.sub)
    ) {
      throw new AppError(
        ERROR_MESSAGES.INVALID_TOKEN,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.INVALID_TOKEN,
      );
    }

    const employee = await EmployeeModel.findById(decoded.sub)
      .select("isActive tokenVersion")
      .lean();

    if (!employee || !employee.isActive) {
      throw new AppError(
        ERROR_MESSAGES.EMPLOYEE_INACTIVE,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.EMPLOYEE_INACTIVE,
      );
    }

    if ((employee.tokenVersion ?? 0) !== decoded.tokenVersion) {
      throw new AppError(
        ERROR_MESSAGES.TOKEN_REVOKED,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.TOKEN_REVOKED,
      );
    }

    const authenticatedReq = req as AuthenticatedRequest;

    authenticatedReq.auth = {
      accountType: "employee",
      employeeId: decoded.sub,
      role: "employee",
    };

    next();
  } catch (error) {
    next(error);
  }
};

// Super admin authorization
export const requireSuperAdmin: RequestHandler = (req, _res, next) => {
  const authenticatedReq = req as AuthenticatedRequest;
  const user = authenticatedReq.auth;

  if (!user) {
    next(
      new AppError(
        ERROR_MESSAGES.UNAUTHENTICATED,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      ),
    );
    return;
  }

  if (user.accountType !== "admin" || user.role !== "super_admin") {
    next(
      new AppError(
        ERROR_MESSAGES.PERMISSION_DENIED,
        HTTP_STATUS.FORBIDDEN,
        ERROR_CODES.PERMISSION_DENIED,
      ),
    );
    return;
  }

  next();
};
