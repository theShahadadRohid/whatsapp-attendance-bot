
import { Router, type RequestHandler } from "express";

import { requireAuth } from "../../common/middleware/auth.middleware.js";
import { requireOrganizationAccess } from "../../common/middleware/organization.middleware.js";
import { requireOrganizationPermission } from "../../common/middleware/permission.middleware.js";
import { validateBody } from "../../common/middleware/validate.middleware.js";

import { adminResetEmployeePasswordSchema } from "../auth/auth.schema.js";

import {
  createEmployeeController,
  deactivateEmployeeController,
  getEmployeeController,
  listEmployeesController,
  resetEmployeePasswordController,
  updateEmployeeController,
} from "./employee.controller.js";

import {
  createEmployeeSchema,
  employeeIdSchema,
  updateEmployeeSchema,
} from "./employee.schema.js";

const employeeRouter = Router({
  mergeParams: true,
});

const validateOrganizationId: RequestHandler = (req, _res, next) => {
  const result = employeeIdSchema.safeParse(req.params.organizationId);

  if (!result.success) {
    next(result.error);
    return;
  }

  next();
};

const validateEmployeeId: RequestHandler = (req, _res, next) => {
  const result = employeeIdSchema.safeParse(req.params.id);

  if (!result.success) {
    next(result.error);
    return;
  }

  next();
};

// Verify admin authentication and organization membership.
employeeRouter.use(
  requireAuth,
  validateOrganizationId,
  requireOrganizationAccess,
);

// Create employee.
employeeRouter.post(
  "/",
  requireOrganizationPermission("employees.create"),
  validateBody(createEmployeeSchema),
  createEmployeeController,
);

// List employees.
employeeRouter.get(
  "/",
  requireOrganizationPermission("employees.view"),
  listEmployeesController,
);

// Get employee details.
employeeRouter.get(
  "/:id",
  requireOrganizationPermission("employees.view"),
  validateEmployeeId,
  getEmployeeController,
);

// Update employee.
employeeRouter.patch(
  "/:id",
  requireOrganizationPermission("employees.update"),
  validateEmployeeId,
  validateBody(updateEmployeeSchema),
  updateEmployeeController,
);

// Reset employee password.
employeeRouter.post(
  "/:id/reset-password",
  requireOrganizationPermission("employees.update"),
  validateEmployeeId,
  validateBody(adminResetEmployeePasswordSchema),
  resetEmployeePasswordController,
);

// Deactivate employee.
employeeRouter.patch(
  "/:id/deactivate",
  requireOrganizationPermission("employees.deactivate"),
  validateEmployeeId,
  deactivateEmployeeController,
);

export { employeeRouter };
