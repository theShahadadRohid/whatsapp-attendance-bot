
import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import mongoose from "mongoose";

import { AppError } from "../../../common/errors/app-error.js";
import { ERROR_CODES } from "../../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../../common/errors/error-status.js";

import { env } from "../../../config/env.js";

import { APP_NAME } from "../../../constants/app.constants.js";
import { AUTH_TOKEN } from "../../../constants/auth.constants.js";

import {
  PlatformUserModel,
  PLATFORM_ROLES,
} from "../users/platform-user.model.js";

import type { PlatformPermission } from "../permissions/platform-permissions.js";
import type { PlatformAuthenticatedRequest } from "./platform-auth.types.js";

function unauthorized(): AppError {
  return new AppError(
    ERROR_MESSAGES.INVALID_CREDENTIALS,
    HTTP_STATUS.UNAUTHORIZED,
    ERROR_CODES.INVALID_CREDENTIALS,
  );
}

function getBearerToken(authorization?: string): string | null {
  if (!authorization?.startsWith(AUTH_TOKEN.AUTHORIZATION_PREFIX)) {
    return null;
  }

  const token = authorization
    .slice(AUTH_TOKEN.AUTHORIZATION_PREFIX.length)
    .trim();

  return token || null;
}

function isPlatformTokenPayload(
  payload: string | JwtPayload,
): payload is JwtPayload & {
  accountType: "platform";
  role: (typeof PLATFORM_ROLES)[number];
  sub: string;
  tokenVersion: number;
} {
  return (
    typeof payload !== "string" &&
    payload.accountType === "platform" &&
    typeof payload.sub === "string" &&
    mongoose.isValidObjectId(payload.sub) &&
    PLATFORM_ROLES.includes(
      payload.role as (typeof PLATFORM_ROLES)[number],
    ) &&
    Number.isInteger(payload.tokenVersion) &&
    payload.tokenVersion >= 0
  );
}

export const requirePlatformAuth: RequestHandler = async (
  req,
  _res,
  next,
) => {
  try {
    const token = getBearerToken(req.headers.authorization);

    if (!token) {
      throw unauthorized();
    }

    const decoded = jwt.verify(token, env.JWT_SECRET, {
      issuer: APP_NAME,
      audience: APP_NAME,
    });

    if (!isPlatformTokenPayload(decoded)) {
      throw unauthorized();
    }

    const platformUser = await PlatformUserModel.findById(
      decoded.sub,
    ).select("role permissions isActive tokenVersion");

    if (!platformUser || !platformUser.isActive) {
      throw unauthorized();
    }

    // The token role must match the user's current database role.
    if (decoded.role !== platformUser.role) {
      throw unauthorized();
    }

    // Every platform token must contain the current token version.
    const currentTokenVersion = platformUser.tokenVersion ?? 0;

    if (decoded.tokenVersion !== currentTokenVersion) {
      throw unauthorized();
    }

    const authenticatedReq = req as PlatformAuthenticatedRequest;

    authenticatedReq.platformAuth = {
      accountType: "platform",
      platformUserId: platformUser.id,
      role: platformUser.role,
      permissions: platformUser.permissions as PlatformPermission[],
    };

    next();
  } catch (error) {
    next(error);
  }
};
