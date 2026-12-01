
import { Router } from "express";

import { authRouter } from "./modules/auth/auth.routes.js";
import { employeeRouter } from "./modules/employees/employee.routes.js";
import { scheduleRouter } from "./modules/schedules/schedule.routes.js";
import { attendanceRouter } from "./modules/attendance/attendance.routes.js";
import { employeeAttendanceRouter } from "./modules/attendance/employee-attendance.routes.js";

import platformAuthRouter from "./modules/platform/auth/platform-auth.routes.js";

export const apiRouter = Router();

// Platform routes
apiRouter.use("/platform/auth", platformAuthRouter);

// Existing application routes
apiRouter.use("/auth", authRouter);
apiRouter.use("/employees", employeeRouter);
apiRouter.use("/schedules", scheduleRouter);
apiRouter.use("/attendance", attendanceRouter);
apiRouter.use("/employee/attendance", employeeAttendanceRouter);
