
import { Router, type RequestHandler } from "express";

import { requireAuth } from "../../common/middleware/auth.middleware.js";
import { requireOrganizationAccess } from "../../common/middleware/organization.middleware.js";
import { requireOrganizationPermission } from "../../common/middleware/permission.middleware.js";
import { validateBody } from "../../common/middleware/validate.middleware.js";

import {
  createHolidaySchema,
  updateCompanyScheduleSchema,
  updateHolidaySchema,
  holidayIdSchema,
} from "./schedule.schema.js";

import {
  getScheduleHandler,
  updateScheduleHandler,
  createHolidayHandler,
  listHolidaysHandler,
  getHolidayHandler,
  updateHolidayHandler,
  deleteHolidayHandler,
} from "./schedule.controller.js";

export const scheduleRouter = Router({
  mergeParams: true,
});

const validateHolidayId: RequestHandler = (
  req,
  _res,
  next,
) => {
  const result = holidayIdSchema.safeParse({
    id: req.params.id,
  });

  if (!result.success) {
    next(result.error);
    return;
  }

  next();
};

// All schedule routes require verified organization membership.
scheduleRouter.use(
  requireAuth,
  requireOrganizationAccess,
);

// Organization schedule.
scheduleRouter.get(
  "/",
  requireOrganizationPermission("schedules.view"),
  getScheduleHandler,
);

scheduleRouter.patch(
  "/",
  requireOrganizationPermission("schedules.manage"),
  validateBody(updateCompanyScheduleSchema),
  updateScheduleHandler,
);

// Organization holidays.
scheduleRouter.get(
  "/holidays",
  requireOrganizationPermission("schedules.view"),
  listHolidaysHandler,
);

scheduleRouter.post(
  "/holidays",
  requireOrganizationPermission("schedules.manage"),
  validateBody(createHolidaySchema),
  createHolidayHandler,
);

scheduleRouter.get(
  "/holidays/:id",
  requireOrganizationPermission("schedules.view"),
  validateHolidayId,
  getHolidayHandler,
);

scheduleRouter.patch(
  "/holidays/:id",
  requireOrganizationPermission("schedules.manage"),
  validateHolidayId,
  validateBody(updateHolidaySchema),
  updateHolidayHandler,
);

scheduleRouter.delete(
  "/holidays/:id",
  requireOrganizationPermission("schedules.manage"),
  validateHolidayId,
  deleteHolidayHandler,
);
