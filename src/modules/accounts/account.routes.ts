
import { Router } from "express";

import { requireAuth } from "../../common/middleware/auth.middleware.js";
import { validateBody } from "../../common/middleware/validate.middleware.js";

import {
  getMyAccountProfileController,
  updateMyAccountProfileController,
} from "./account.controller.js";
import { updateAccountProfileSchema } from "./account.schema.js";

export const accountRouter = Router();

accountRouter.get(
  "/me",
  requireAuth,
  getMyAccountProfileController,
);

accountRouter.patch(
  "/me",
  requireAuth,
  validateBody(updateAccountProfileSchema),
  updateMyAccountProfileController,
);
