
import { Router } from "express";

import { requireEmployeeAuth } from "../../common/middleware/auth.middleware.js";
import { validateBody } from "../../common/middleware/validate.middleware.js";

import { employeeProfileUpdateSchema } from "./employee.schema.js";
import { updateEmployeeProfileController } from "./employee-profile.controller.js";

const employeeProfileRouter = Router();

// Employee authentication is required.
// The employee ID is taken from the verified token, never from the request.
employeeProfileRouter.use(requireEmployeeAuth);

// Update own profile details.
employeeProfileRouter.patch(
  "/",
  validateBody(employeeProfileUpdateSchema),
  updateEmployeeProfileController,
);

export { employeeProfileRouter };
