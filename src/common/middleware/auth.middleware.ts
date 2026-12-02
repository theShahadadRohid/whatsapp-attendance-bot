
import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";

import { AppError } from "../errors/app-error.js";
import { ERROR_CODES } from "../errors/error-codes.js";
import { ERROR_MESSAGES } from "../errors/error-messages.js";
import { HTTP_STATUS } from "../errors/error-status.js";

import { env } from "../../config/env.js";
import { APP_NAME } from "../../constants/app.constants.js";
import { AUTH_TOKEN } from "../../constants/auth.constants.js";

import { AdminModel } from "../../modules/auth/admin.model.js";
import { EmployeeModel } from "../../modules/employees/employee.model.js";

import type { AuthenticatedRequest } from "../../modules/auth/auth.types.js";

interface AdminAccessTokenPayload extends JwtPayload {
  sub: string;
  accountType: "admin";
  role: "manager";
  tokenVersion: number;
}

interface EmployeeAccessTokenPayload extends JwtPayload {
  sub: string;
  accountType: "employee";
  role: "employee";
  tokenVersion: number;
}

function unauthenticated(): AppError {
  return new AppError(
    ERROR_MESSAGES.UNAUTHENTICATED,
    HTTP_STATUS.UNAUTHORIZED,
    ERROR_CODES.UNAUTHENTICATED,
  );
}

function invalidToken(): AppError {
  return new AppError(
    ERROR_MESSAGES.INVALID_TOKEN,
    HTTP_STATUS.UNAUTHORIZED,
    ERROR_CODES.INVALID_TOKEN,
  );
}

function getBearerToken(authorization?: string): string {
  const prefix = AUTH_TOKEN.AUTHORIZATION_PREFIX;

  if (!authorization?.startsWith(prefix)) {
    throw unauthenticated();
  }

  const token = authorization.slice(prefix.length).trim();

  if (!token) {
    throw unauthenticated();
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
    decoded.role === "manager" &&
    Number.isInteger(decoded.tokenVersion)
  );
}

function isEmployeePayload(
  decoded: string | JwtPayload,
): decoded is EmployeeAccessTokenPayload {
  return (
    typeof decoded !== "string" &&
    typeof decoded.sub === "string" &&
    Types.ObjectId.isValid(decoded.sub) &&
    decoded.accountType === "employee" &&
    decoded.role === "employee" &&
    Number.isInteger(decoded.tokenVersion)
  );
}

// Organization admin authentication.
export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const token = getBearerToken(req.headers.authorization);
    const decoded = verifyAccessToken(token);

    if (!isAdminPayload(decoded)) {
      throw invalidToken();
    }

    const admin = await AdminModel.findById(decoded.sub)
      .select("isActive role tokenVersion")
      .lean();

    if (!admin || !admin.isActive) {
      throw unauthenticated();
    }

    if (admin.role !== "manager") {
      throw invalidToken();
    }

    if ((admin.tokenVersion ?? 0) !== decoded.tokenVersion) {
      throw new AppError(
        ERROR_MESSAGES.TOKEN_REVOKED,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.TOKEN_REVOKED,
      );
    }

    const authenticatedReq = req as AuthenticatedRequest;

    authenticatedReq.auth = {
      accountType: "admin",
      adminId: decoded.sub,
      role: "manager",
    };

    next();
  } catch (error) {
    next(error);
  }
};

// Shared employee authentication with optional password-change restriction.
function createEmployeeAuthMiddleware(
  allowPasswordChange: boolean,
): RequestHandler {
  return async (req, _res, next) => {
    try {
      const token = getBearerToken(req.headers.authorization);
      const decoded = verifyAccessToken(token);

      if (!isEmployeePayload(decoded)) {
        throw invalidToken();
      }

      const employee = await EmployeeModel.findById(decoded.sub)
        .select("isActive tokenVersion mustChangePassword")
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

      if (employee.mustChangePassword && !allowPasswordChange) {
        throw new AppError(
          "You must change your password before accessing this resource.",
          HTTP_STATUS.FORBIDDEN,
          ERROR_CODES.EMPLOYEE_PASSWORD_CHANGE_REQUIRED,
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
}

// Normal employee routes require a completed password change.
export const requireEmployeeAuth =
  createEmployeeAuthMiddleware(false);

// Only the password-change route can use this middleware.
export const requireEmployeePasswordChangeAuth =
  createEmployeeAuthMiddleware(true);

// Platform authorization must use the separate platform auth middleware.
export const requireSuperAdmin: RequestHandler = (_req, _res, next) => {
  next(
    new AppError(
      ERROR_MESSAGES.PERMISSION_DENIED,
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.PERMISSION_DENIED,
    ),
  );
};
