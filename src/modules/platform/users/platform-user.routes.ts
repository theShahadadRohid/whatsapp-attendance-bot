
import { Router } from "express";

import { validateBody } from "../../../common/middleware/validate.middleware.js";

import { requirePlatformAuth } from "../auth/platform-auth.middleware.js";
import { requirePlatformPermission } from "../permissions/platform-permission.middleware.js";

import {
  changePlatformPasswordSchema,
  createPlatformUserSchema,
  updatePlatformUserSchema,
} from "./platform-user.schema.js";

import {
  changePlatformPasswordController,
  createPlatformUserController,
  getPlatformUserController,
  listPlatformUsersController,
  setPlatformUserActiveStatusController,
  updatePlatformUserController,
} from "./platform-user.controller.js";

const router = Router();

router.use(requirePlatformAuth);

// Change the currently authenticated user's password.
router.patch(
  "/me/password",
  validateBody(changePlatformPasswordSchema),
  changePlatformPasswordController,
);

router.get(
  "/",
  requirePlatformPermission("platform.users.view"),
  listPlatformUsersController,
);

router.post(
  "/",
  requirePlatformPermission("platform.users.create"),
  validateBody(createPlatformUserSchema),
  createPlatformUserController,
);

router.get(
  "/:id",
  requirePlatformPermission("platform.users.view"),
  getPlatformUserController,
);

router.patch(
  "/:id",
  requirePlatformPermission("platform.users.update"),
  validateBody(updatePlatformUserSchema),
  updatePlatformUserController,
);

router.patch(
  "/:id/status",
  requirePlatformPermission("platform.users.deactivate"),
  setPlatformUserActiveStatusController,
);

export default router;
