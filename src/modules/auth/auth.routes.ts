
import { Router, type RequestHandler } from "express";

import {
  employeeLogin,
  getCurrentAdmin,
  getCurrentEmployee,
  login,
  changeEmployeePasswordController,
  resetEmployeePasswordController,
} from "./auth.controller.js";

import {
  employeeLoginSchema,
  loginSchema,
  changeEmployeePasswordSchema,
  adminResetEmployeePasswordSchema,
} from "./auth.schema.js";

import {
  requireAuth,
  requireEmployeeAuth,
} from "../../common/middleware/auth.middleware.js";

import { requireOrganizationAccess } from "../../common/middleware/organization.middleware.js";
import { requireOrganizationPermission } from "../../common/middleware/permission.middleware.js";
import { validateBody } from "../../common/middleware/validate.middleware.js";
import { employeeIdSchema } from "../employees/employee.schema.js";

const authRouter = Router();

const validateOrganizationAndEmployeeIds: RequestHandler = (
  req,
  _res,
  next,
) => {
  const organizationResult = employeeIdSchema.safeParse(
    req.params.organizationId,
  );

  const employeeResult = employeeIdSchema.safeParse(
    req.params.employeeId,
  );

  if (!organizationResult.success) {
    next(organizationResult.error);
    return;
  }

  if (!employeeResult.success) {
    next(employeeResult.error);
    return;
  }

  next();
};

// Admin authentication.
authRouter.post("/login", validateBody(loginSchema), login);
authRouter.get("/me", requireAuth, getCurrentAdmin);

// Employee authentication.
authRouter.post(
  "/employee/login",
  validateBody(employeeLoginSchema),
  employeeLogin,
);

authRouter.get(
  "/employee/me",
  requireEmployeeAuth,
  getCurrentEmployee,
);

// Employees change their own passwords.
authRouter.post(
  "/employee/change-password",
  requireEmployeeAuth,
  validateBody(changeEmployeePasswordSchema),
  changeEmployeePasswordController,
);

// Organization admins reset an employee password.
authRouter.post(
  "/employee/:organizationId/:employeeId/reset-password",
  requireAuth,
  validateOrganizationAndEmployeeIds,
  requireOrganizationAccess,
  requireOrganizationPermission("employees.update"),
  validateBody(adminResetEmployeePasswordSchema),
  resetEmployeePasswordController,
);

export { authRouter };
