
import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";

import { AppError } from "../errors/app-error.js";
import { ERROR_CODES } from "../errors/error-codes.js";
import { ERROR_MESSAGES } from "../errors/error-messages.js";
import { HTTP_STATUS } from "../errors/error-status.js";

import { env } from "../../config/env.js";
import { APP_NAME } from "../../constants/app.constants.js";
import { ADMIN_ROLES, type AdminRole } from "../../modules/auth/admin.model.js";
import { EmployeeModel } from "../../modules/employees/employee.model.js";
import type { AuthenticatedRequest } from "../../modules/auth/auth.types.js";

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
  if (!authorization?.startsWith("Bearer ")) {
    throw new AppError(
      ERROR_MESSAGES.UNAUTHENTICATED,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.UNAUTHENTICATED,
    );
  }

  const token = authorization.slice("Bearer ".length).trim();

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
export const requireAuth: RequestHandler = (req, _res, next) => {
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

    const authenticatedReq = req as AuthenticatedRequest;

    authenticatedReq.auth = {
      accountType: "admin",
      adminId: decoded.sub,
      role: decoded.role,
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
  let decoded: string | JwtPayload;

  try {
    const token = getBearerToken(req.headers.authorization);
    decoded = verifyAccessToken(token);
  } catch (error) {
    next(error);
    return;
  }

  if (!isEmployeePayload(decoded) || !Types.ObjectId.isValid(decoded.sub)) {
    next(
      new AppError(
        ERROR_MESSAGES.INVALID_TOKEN,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.INVALID_TOKEN,
      ),
    );
    return;
  }

  try {
    const employee = await EmployeeModel.findById(decoded.sub)
      .select("isActive tokenVersion")
      .lean();

    if (!employee || !employee.isActive) {
      next(
        new AppError(
          ERROR_MESSAGES.EMPLOYEE_INACTIVE,
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.EMPLOYEE_INACTIVE,
        ),
      );
      return;
    }

    if ((employee.tokenVersion ?? 0) !== decoded.tokenVersion) {
      next(
        new AppError(
          ERROR_MESSAGES.TOKEN_REVOKED,
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.TOKEN_REVOKED,
        ),
      );
      return;
    }

    const authenticatedReq = req as AuthenticatedRequest;

    authenticatedReq.auth = {
      accountType: "employee",
      employeeId: decoded.sub,
      role: "employee",
    };

    next();
  } catch (error) {
    // Database errors must reach the central error handler unchanged.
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
