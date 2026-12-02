
import { Router } from "express";

import { requireAuth } from "../../../common/middleware/auth.middleware.js";
import { requireOrganizationAccess } from "../../../common/middleware/organization.middleware.js";
import { requireOrganizationPermission } from "../../../common/middleware/permission.middleware.js";

import {
  getOrganizationSettingsController,
  updateOrganizationSettingsController,
} from "./organization-settings.controller.js";

export const organizationSettingsRouter = Router();

organizationSettingsRouter.get(
  "/:organizationId/settings",
  requireAuth,
  requireOrganizationAccess,
  requireOrganizationPermission("organization.settings.view"),
  getOrganizationSettingsController,
);

organizationSettingsRouter.patch(
  "/:organizationId/settings",
  requireAuth,
  requireOrganizationAccess,
  requireOrganizationPermission("organization.settings.manage"),
  updateOrganizationSettingsController,
);
