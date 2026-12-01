import { Router, type RequestHandler } from "express";

import { requirePlatformAuth } from "../auth/platform-auth.middleware.js";
import { requirePlatformPermission } from "../permissions/platform-permission.middleware.js";

import {
  createPlatformOrganizationController,
  getPlatformOrganizationController,
  listPlatformOrganizationsController,
  updatePlatformOrganizationController,
  updatePlatformOrganizationStatusController,
} from "./platform-organization.controller.js";

import { validateBody } from "../../../common/middleware/validate.middleware.js";

import {
  createPlatformOrganizationSchema,
  updatePlatformOrganizationSchema,
} from "./platform-organization.schema.js";

const router = Router();

const setOrganizationStatus = (
  status: "active" | "suspended",
): RequestHandler => (req, _res, next) => {
  req.body = { status };
  next();
};

router.use(requirePlatformAuth);

router.get(
  "/",
  requirePlatformPermission("platform.organizations.view"),
  listPlatformOrganizationsController,
);

router.post(
  "/",
  requirePlatformPermission("platform.organizations.create"),
  validateBody(createPlatformOrganizationSchema),
  createPlatformOrganizationController,
);

router.get(
  "/:id",
  requirePlatformPermission("platform.organizations.view"),
  getPlatformOrganizationController,
);

router.patch(
  "/:id",
  requirePlatformPermission("platform.organizations.update"),
  validateBody(updatePlatformOrganizationSchema),
  updatePlatformOrganizationController,
);

router.patch(
  "/:id/suspend",
  requirePlatformPermission("platform.organizations.suspend"),
  setOrganizationStatus("suspended"),
  updatePlatformOrganizationStatusController,
);

router.patch(
  "/:id/activate",
  requirePlatformPermission("platform.organizations.activate"),
  setOrganizationStatus("active"),
  updatePlatformOrganizationStatusController,
);

export default router;