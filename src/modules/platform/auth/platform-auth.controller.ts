
import type { RequestHandler } from "express";

import {
  loginPlatformUser,
  logoutPlatformUser,
} from "./platform-auth.service.js";

import type { PlatformLoginInput } from "./platform-auth.schema.js";
import type { PlatformAuthenticatedRequest } from "./platform-auth.types.js";

export const platformLoginController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await loginPlatformUser(
      req.body as PlatformLoginInput,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const platformLogoutController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const authenticatedReq = req as PlatformAuthenticatedRequest;
    const platformUserId = authenticatedReq.platformAuth?.platformUserId;

    if (!platformUserId) {
      res.status(401).json({
        success: false,
        message: "Platform authentication required.",
      });
      return;
    }

    const result = await logoutPlatformUser(platformUserId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
