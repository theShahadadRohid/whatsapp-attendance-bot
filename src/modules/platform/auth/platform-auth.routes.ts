
import { Router } from "express";

import { validateBody } from "../../../common/middleware/validate.middleware.js";

import {
  platformLoginSchema,
} from "./platform-auth.schema.js";

import {
  platformLoginController,
} from "./platform-auth.controller.js";

import {
  requirePlatformAuth,
} from "./platform-auth.middleware.js";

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
    res.status(200).json({
      success: true,
      data: req.platformAuth,
    });
  },
);

export default router;
