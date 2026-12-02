
import { Router } from "express";

import {
  employeeLogin,
  getCurrentAdmin,
  getCurrentEmployee,
  login,
  changeEmployeePasswordController,
  logoutAdminController,
} from "./auth.controller.js";

import {
  employeeLoginSchema,
  loginSchema,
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

// Employees can always access this endpoint to change their password.
authRouter.post(
  "/employee/change-password",
  requireEmployeePasswordChangeAuth,
  validateBody(changeEmployeePasswordSchema),
  changeEmployeePasswordController,
);

export { authRouter };
