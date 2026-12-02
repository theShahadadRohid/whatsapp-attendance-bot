
import { Router } from "express";

import { requireAuth } from "../../../common/middleware/auth.middleware.js";
import { requireOrganizationAccess } from "../../../common/middleware/organization.middleware.js";
import { requireOrganizationPermission } from "../../../common/middleware/permission.middleware.js";
import { validateBody } from "../../../common/middleware/validate.middleware.js";

import { updateOrganizationMembershipSchema } from "./organization-membership.schema.js";

import {
  createOrganizationMembershipController,
  listOrganizationMembershipsController,
  updateOrganizationMembershipController,
} from "./organization-membership.controller.js";

export const organizationMembershipRouter = Router();

// List organization members.
organizationMembershipRouter.get(
  "/:organizationId/members",
  requireAuth,
  requireOrganizationAccess,
  requireOrganizationPermission("organization.members.view"),
  listOrganizationMembershipsController,
);

// Add an organization member.
organizationMembershipRouter.post(
  "/:organizationId/members",
  requireAuth,
  requireOrganizationAccess,
  requireOrganizationPermission("organization.members.manage"),
  createOrganizationMembershipController,
);

// Update an organization membership.
organizationMembershipRouter.patch(
  "/:organizationId/members/:membershipId",
  requireAuth,
  requireOrganizationAccess,
  requireOrganizationPermission("organization.members.manage"),
  validateBody(updateOrganizationMembershipSchema),
  updateOrganizationMembershipController,
);
