
import { Router } from "express";

import {
  employeeLogin,
  getCurrentAdmin,
  getCurrentEmployee,
  login,
  changeAdminPasswordController,
  changeEmployeePasswordController,
  logoutAdminController,
  logoutEmployeeController,
} from "./auth.controller.js";

import {
  employeeLoginSchema,
  loginSchema,
  changeAdminPasswordSchema,
  changeEmployeePasswordSchema,
} from "./auth.schema.js";

import {
  requireAuth,
  requireEmployeeAuth,
  requireEmployeePasswordChangeAuth,
} from "../../common/middleware/auth.middleware.js";

import { validateBody } from "../../common/middleware/validate.middleware.js";

const authRouter = Router();

// Admin authentication.
authRouter.post("/login", validateBody(loginSchema), login);
authRouter.get("/me", requireAuth, getCurrentAdmin);
authRouter.post("/logout", requireAuth, logoutAdminController);

authRouter.post(
  "/change-password",
  requireAuth,
  validateBody(changeAdminPasswordSchema),
  changeAdminPasswordController,
);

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

authRouter.post(
  "/employee/logout",
  requireEmployeePasswordChangeAuth,
  logoutEmployeeController,
);

// Employees can always access this endpoint to change their password.
authRouter.post(
  "/employee/change-password",
  requireEmployeePasswordChangeAuth,
  validateBody(changeEmployeePasswordSchema),
  changeEmployeePasswordController,
);

export { authRouter };
