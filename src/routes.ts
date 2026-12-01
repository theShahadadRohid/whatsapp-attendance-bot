
import { Router } from "express";

import { authRouter } from "./modules/auth/auth.routes.js";
import { employeeRouter } from "./modules/employees/employee.routes.js";
import { scheduleRouter } from "./modules/schedules/schedule.routes.js";
import { attendanceRouter } from "./modules/attendance/attendance.routes.js";
import { employeeAttendanceRouter } from "./modules/attendance/employee-attendance.routes.js";

import platformAuthRouter from "./modules/platform/auth/platform-auth.routes.js";
import platformUsersRouter from "./modules/platform/users/platform-user.routes.js";
import platformOrganizationsRouter from "./modules/platform/organizations/platform-organization.routes.js";

import { organizationMembershipRouter } from "./modules/organizations/members/organization-membership.routes.js";

export const apiRouter = Router();

// Platform routes.
apiRouter.use("/platform/auth", platformAuthRouter);
apiRouter.use("/platform/users", platformUsersRouter);
apiRouter.use("/platform/organizations", platformOrganizationsRouter);

// Organization-scoped employee management.
apiRouter.use(
  "/organizations/:organizationId/employees",
  employeeRouter,
);

// Organization membership management.
apiRouter.use("/organizations", organizationMembershipRouter);

// Organization application routes.
apiRouter.use("/auth", authRouter);

apiRouter.use(
  "/organizations/:organizationId/schedules",
  scheduleRouter,
);

// Legacy attendance routes will be migrated separately.
apiRouter.use("/attendance", attendanceRouter);

// Employee self-service attendance routes.
apiRouter.use("/employee/attendance", employeeAttendanceRouter);
