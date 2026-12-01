
import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

import { EmployeeModel } from "../../modules/employees/employee.model.js";
import {
  ADMIN_ROLES,
  type AdminRole,
} from "../../modules/auth/admin.model.js";
import type { AuthenticatedRequest } from "../../modules/auth/auth.types.js";

import { AppError } from "../errors/app-error.js";
import { ERROR_CODES } from "../errors/error-codes.js";
import { ERROR_MESSAGES } from "../errors/error-messages.js";
import { HTTP_STATUS } from "../errors/error-status.js";

import { env } from "../../config/env.js";
import { APP_NAME } from "../../constants/app.constants.js";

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

function createAuthenticationError(): AppError {
  return new AppError(
    ERROR_MESSAGES.UNAUTHENTICATED,
    HTTP_STATUS.UNAUTHORIZED,
    ERROR_CODES.UNAUTHENTICATED,
  );
}

function createInvalidTokenError(error?: unknown): AppError {
  const isExpired =
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    error.name === "TokenExpiredError";

  if (isExpired) {
    return new AppError(
      ERROR_MESSAGES.TOKEN_EXPIRED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.TOKEN_EXPIRED,
    );
  }

  return new AppError(
    ERROR_MESSAGES.INVALID_TOKEN,
    HTTP_STATUS.UNAUTHORIZED,
    ERROR_CODES.INVALID_TOKEN,
  );
}

function verifyAccessToken(token: string): string | JwtPayload {
  return jwt.verify(token, env.JWT_SECRET, {
    issuer: APP_NAME,
    audience: APP_NAME,
  });
}

function getBearerToken(authorization?: string): string | null {
  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice("Bearer ".length).trim();

  return token || null;
}

// Admin authentication
export const requireAuth: RequestHandler = (req, _res, next) => {
  const authenticatedReq = req as AuthenticatedRequest;
  const token = getBearerToken(req.headers.authorization);

  if (!token) {
    return next(createAuthenticationError());
  }

  let decoded: string | JwtPayload;

  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    return next(createInvalidTokenError(error));
  }

  if (
    typeof decoded === "string" ||
    typeof decoded.sub !== "string" ||
    !decoded.sub ||
    decoded.accountType !== "admin" ||
    typeof decoded.role !== "string" ||
    !ADMIN_ROLES.includes(decoded.role as AdminRole)
  ) {
    return next(createInvalidTokenError());
  }

  const payload = decoded as AdminAccessTokenPayload;

  authenticatedReq.auth = {
    accountType: "admin",
    adminId: payload.sub,
    role: payload.role,
  };

  next();
};

// Employee authentication
export const requireEmployeeAuth: RequestHandler = async (
  req,
  _res,
  next,
) => {
  const authenticatedReq = req as AuthenticatedRequest;
  const token = getBearerToken(req.headers.authorization);

  if (!token) {
    return next(createAuthenticationError());
  }

  let decoded: string | JwtPayload;

  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    return next(createInvalidTokenError(error));
  }

  if (
    typeof decoded === "string" ||
    typeof decoded.sub !== "string" ||
    !decoded.sub ||
    decoded.accountType !== "employee" ||
    decoded.role !== "employee" ||
    !Number.isInteger(decoded.tokenVersion)
  ) {
    return next(createInvalidTokenError());
  }

  const payload = decoded as EmployeeAccessTokenPayload;

  try {
    const employee = await EmployeeModel.findById(payload.sub)
      .select("isActive tokenVersion")
      .lean();

    if (!employee || !employee.isActive) {
      return next(
        new AppError(
          ERROR_MESSAGES.EMPLOYEE_INACTIVE,
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.EMPLOYEE_INACTIVE,
        ),
      );
    }

    if ((employee.tokenVersion ?? 0) !== payload.tokenVersion) {
      return next(
        new AppError(
          ERROR_MESSAGES.TOKEN_EXPIRED,
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.TOKEN_EXPIRED,
        ),
      );
    }

    authenticatedReq.auth = {
      accountType: "employee",
      employeeId: payload.sub,
      role: "employee",
    };

    next();
  } catch (error) {
    next(error);
  }
};

// Super Admin authorization
export const requireSuperAdmin: RequestHandler = (
  req,
  _res,
  next,
) => {
  const authenticatedReq = req as AuthenticatedRequest;
  const user = authenticatedReq.auth;

  if (!user) {
    return next(createAuthenticationError());
  }

  if (user.role !== "super_admin") {
    return next(
      new AppError(
        ERROR_MESSAGES.PERMISSION_DENIED,
        HTTP_STATUS.FORBIDDEN,
        ERROR_CODES.PERMISSION_DENIED,
      ),
    );
  }

  next();
};
