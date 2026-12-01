
import type { RequestHandler } from "express";

import type { PlatformPermission } from "./platform-permissions.js";
import type { PlatformAuthenticatedRequest } from "../auth/platform-auth.types.js";

function forbidden(res: Parameters<RequestHandler>[1], message: string) {
  return res.status(403).json({
    success: false,
    message,
  });
}

export function requirePlatformPermission(
  permission: PlatformPermission,
): RequestHandler {
  return (req, res, next) => {
    const authenticatedReq = req as PlatformAuthenticatedRequest;
    const platformAuth = authenticatedReq.platformAuth;

    if (!platformAuth) {
      return res.status(401).json({
        success: false,
        message: "Platform authentication required.",
      });
    }

    // The platform owner has all platform permissions.
    if (platformAuth.role === "platform_owner") {
      return next();
    }

    if (!platformAuth.permissions.includes(permission)) {
      return forbidden(res, "You do not have permission to perform this action.");
    }

    return next();
  };
}

export const requirePlatformOwner: RequestHandler = (
  req,
  res,
  next,
) => {
  const authenticatedReq = req as PlatformAuthenticatedRequest;
  const platformAuth = authenticatedReq.platformAuth;

  if (!platformAuth) {
    return res.status(401).json({
      success: false,
      message: "Platform authentication required.",
    });
  }

  if (platformAuth.role !== "platform_owner") {
    return forbidden(res, "Only the platform owner can perform this action.");
  }

  return next();
};
