
import { Router, type RequestHandler } from "express";

import { requireAuth } from "../../common/middleware/auth.middleware.js";
import { validateBody } from "../../common/middleware/validate.middleware.js";

import {
  createEmployeeController,
  deactivateEmployeeController,
  getEmployeeController,
  listEmployeesController,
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

// All employee management routes require admin authentication
// and a valid organization ID.
employeeRouter.use(requireAuth, validateOrganizationId);

employeeRouter.post(
  "/",
  validateBody(createEmployeeSchema),
  createEmployeeController,
);

employeeRouter.get("/", listEmployeesController);

employeeRouter.get(
  "/:id",
  validateEmployeeId,
  getEmployeeController,
);

employeeRouter.patch(
  "/:id",
  validateEmployeeId,
  validateBody(updateEmployeeSchema),
  updateEmployeeController,
);

employeeRouter.patch(
  "/:id/deactivate",
  validateEmployeeId,
  deactivateEmployeeController,
);

export { employeeRouter };
