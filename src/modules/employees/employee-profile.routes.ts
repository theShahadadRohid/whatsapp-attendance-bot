import { Router } from "express";

import { requireEmployeeAuth } from "../../common/middleware/auth.middleware.js";
import { validateBody } from "../../common/middleware/validate.middleware.js";

import { employeeProfileUpdateSchema } from "./employee.schema.js";
import { employeeProfilePhotoUpload } from "./employee-profile-photo.upload.js";

import {
  removeEmployeeProfilePhotoController,
  updateEmployeeProfileController,
  uploadEmployeeProfilePhotoController,
} from "./employee-profile.controller.js";

const employeeProfileRouter = Router();

// Employee authentication is required.
// The employee ID comes from the verified token.
employeeProfileRouter.use(requireEmployeeAuth);

// Update own profile details.
employeeProfileRouter.patch(
  "/",
  validateBody(employeeProfileUpdateSchema),
  updateEmployeeProfileController,
);

// Upload or replace own profile photo.
employeeProfileRouter.post(
  "/photo",
  employeeProfilePhotoUpload,
  uploadEmployeeProfilePhotoController,
);

// Remove own profile photo.
employeeProfileRouter.delete(
  "/photo",
  removeEmployeeProfilePhotoController,
);

export { employeeProfileRouter };