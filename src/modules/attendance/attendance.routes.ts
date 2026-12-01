import { Router, type RequestHandler } from "express";

import { requireAuth } from "../../common/middleware/auth.middleware.js";
import { requireOrganizationAccess } from "../../common/middleware/organization.middleware.js";
import { requireOrganizationPermission } from "../../common/middleware/permission.middleware.js";
import { validateBody } from "../../common/middleware/validate.middleware.js";

import {
  attendanceIdSchema,
  checkInSchema,
  checkOutSchema,
  correctAttendanceSchema,
  employeeAttendanceIdSchema,
} from "./attendance.schema.js";

import {
  checkIn,
  checkOut,
  correctAttendanceRecord,
  getAttendanceList,
  getDashboard,
  getEmployeeHistory,
  getReviewQueue,
  processDaily,
  reviewAutoCheckout,
} from "./attendance.controller.js";

export const attendanceRouter = Router({
  mergeParams: true,
});

const validateAttendanceId: RequestHandler = (req, _res, next) => {
  const result = attendanceIdSchema.safeParse({ id: req.params.id });

  if (!result.success) {
    next(result.error);
    return;
  }

  next();
};

const validateEmployeeId: RequestHandler = (req, _res, next) => {
  const result = employeeAttendanceIdSchema.safeParse({
    employeeId: req.params.employeeId,
  });

  if (!result.success) {
    next(result.error);
    return;
  }

  next();
};

attendanceRouter.use(
  requireAuth,
  requireOrganizationAccess,
);

// Dashboard and attendance records.
attendanceRouter.get(
  "/dashboard",
  requireOrganizationPermission("organization.dashboard.view"),
  getDashboard,
);

attendanceRouter.get(
  "/records",
  requireOrganizationPermission("attendance.view"),
  getAttendanceList,
);

// Admin-managed employee attendance.
attendanceRouter.post(
  "/employees/:employeeId/check-in",
  requireOrganizationPermission("attendance.manage"),
  validateEmployeeId,
  validateBody(checkInSchema),
  checkIn,
);

attendanceRouter.post(
  "/employees/:employeeId/check-out",
  requireOrganizationPermission("attendance.manage"),
  validateEmployeeId,
  validateBody(checkOutSchema),
  checkOut,
);

// Manual daily processing.
attendanceRouter.post(
  "/process/:date",
  requireOrganizationPermission("attendance.manage"),
  processDaily,
);

// Attendance review.
attendanceRouter.get(
  "/reviews",
  requireOrganizationPermission("attendance.review"),
  getReviewQueue,
);

attendanceRouter.patch(
  "/:id/review",
  requireOrganizationPermission("attendance.review"),
  validateAttendanceId,
  reviewAutoCheckout,
);

// Employee attendance history within this organization.
attendanceRouter.get(
  "/employees/:employeeId/history",
  requireOrganizationPermission("attendance.view"),
  validateEmployeeId,
  getEmployeeHistory,
);

// Attendance correction.
attendanceRouter.patch(
  "/:id/correct",
  requireOrganizationPermission("attendance.correct"),
  validateAttendanceId,
  validateBody(correctAttendanceSchema),
  correctAttendanceRecord,
);
