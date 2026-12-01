
import { Router } from "express";

import { requireAuth } from "../../../common/middleware/auth.middleware.js";
import { validateBody } from "../../../common/middleware/validate.middleware.js";

import { updateOrganizationMembershipSchema } from "./organization-membership.schema.js";

import {
  createOrganizationMembershipController,
  listOrganizationMembershipsController,
  updateOrganizationMembershipController,
} from "./organization-membership.controller.js";

export const organizationMembershipRouter = Router();

organizationMembershipRouter.use(requireAuth);

organizationMembershipRouter.get(
  "/:organizationId/members",
  listOrganizationMembershipsController,
);

organizationMembershipRouter.post(
  "/:organizationId/members",
  createOrganizationMembershipController,
);

organizationMembershipRouter.patch(
  "/:organizationId/members/:membershipId",
  validateBody(updateOrganizationMembershipSchema),
  updateOrganizationMembershipController,
);
