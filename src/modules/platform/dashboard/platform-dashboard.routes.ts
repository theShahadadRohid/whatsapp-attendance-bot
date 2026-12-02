
import { Router } from "express";

import { requirePlatformAuth } from "../auth/platform-auth.middleware.js";
import { requirePlatformPermission } from "../permissions/platform-permission.middleware.js";

import { getPlatformDashboardController } from "./platform-dashboard.controller.js";

const router = Router();

router.use(requirePlatformAuth);

router.get(
  "/",
  requirePlatformPermission("platform.dashboard.view"),
  getPlatformDashboardController,
);

export default router;
