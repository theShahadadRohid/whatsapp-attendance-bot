
import { Router } from "express";

import { validateBody } from "../../../common/middleware/validate.middleware.js";

import {
  platformLoginSchema,
} from "./platform-auth.schema.js";

import {
  platformLoginController,
  platformLogoutController,
} from "./platform-auth.controller.js";

import {
  requirePlatformAuth,
} from "./platform-auth.middleware.js";

import type {
  PlatformAuthenticatedRequest,
} from "./platform-auth.types.js";

const router = Router();

router.post(
  "/login",
  validateBody(platformLoginSchema),
  platformLoginController,
);

router.get(
  "/me",
  requirePlatformAuth,
  (req, res) => {
    const authenticatedReq = req as PlatformAuthenticatedRequest;

    res.status(200).json({
      success: true,
      data: authenticatedReq.platformAuth,
    });
  },
);

router.post(
  "/logout",
  requirePlatformAuth,
  platformLogoutController,
);

export default router;
