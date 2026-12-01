
import { randomUUID } from "node:crypto";

import cors from "cors";
import express, { type RequestHandler } from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import rateLimit from "express-rate-limit";

import { appConfig } from "./config/app.config.js";
import { env } from "./config/env.js";

import {
  connectToDatabase,
  isDatabaseConnected,
} from "./config/database.js";

import {
  APP_NAME,
  JSON_BODY_LIMIT,
  MAX_REQUEST_ID_LENGTH,
  REQUEST_ID_HEADER,
} from "./constants/app.constants.js";

import {
  API_PREFIX,
  CRON_ATTENDANCE_PATH,
  CRON_AUTHORIZATION_PREFIX,
  HEALTH_PATH,
  READINESS_PATH,
} from "./constants/api.constants.js";

import { RESPONSE_MESSAGES } from "./constants/response.constants.js";

import { ERROR_CODES } from "./common/errors/error-codes.js";
import { ERROR_MESSAGES } from "./common/errors/error-messages.js";
import { HTTP_STATUS } from "./common/errors/error-status.js";
import { AppError } from "./common/errors/app-error.js";

import { errorHandler } from "./common/errors/error-handler.js";
import { logger } from "./common/logging/logger.js";

import { notFoundMiddleware } from "./common/middleware/not-found.middleware.js";

import { processPendingAttendanceDates } from "./modules/attendance/attendance.processor.js";

import { authRouter } from "./modules/auth/auth.routes.js";
import { employeeRouter } from "./modules/employees/employee.routes.js";
import { scheduleRouter } from "./modules/schedules/schedule.routes.js";
import { attendanceRouter } from "./modules/attendance/attendance.routes.js";
import { employeeAttendanceRouter } from "./modules/attendance/employee-attendance.routes.js";

export const app = express();

let databaseConnection: Promise<boolean> | undefined;

async function ensureDatabaseConnection(): Promise<void> {
  if (isDatabaseConnected()) {
    return;
  }

  if (!databaseConnection) {
    databaseConnection = connectToDatabase().catch((error: unknown) => {
      databaseConnection = undefined;
      throw error;
    });
  }

  try {
    const connected = await databaseConnection;

    if (!connected || !isDatabaseConnected()) {
      throw new AppError(
        ERROR_MESSAGES.DATABASE_UNAVAILABLE,
        HTTP_STATUS.SERVICE_UNAVAILABLE,
        ERROR_CODES.DATABASE_UNAVAILABLE,
      );
    }
  } catch (error) {
    databaseConnection = undefined;

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(
      ERROR_MESSAGES.DATABASE_UNAVAILABLE,
      HTTP_STATUS.SERVICE_UNAVAILABLE,
      ERROR_CODES.DATABASE_UNAVAILABLE,
    );
  }
}

const requireDatabase: RequestHandler = (_req, _res, next) => {
  void ensureDatabaseConnection()
    .then(() => next())
    .catch(next);
};

app.disable("x-powered-by");

// 1. Request ID and request logging
app.use(
  pinoHttp({
    logger,
    genReqId: (req, res) => {
      const incomingId = req.headers[REQUEST_ID_HEADER];

      const requestId =
        typeof incomingId === "string" &&
        incomingId.trim().length > 0 &&
        incomingId.length <= MAX_REQUEST_ID_LENGTH
          ? incomingId.trim()
          : randomUUID();

      res.setHeader(REQUEST_ID_HEADER, requestId);

      return requestId;
    },
  }),
);

// 2. CORS
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || appConfig.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(
        new AppError(
          ERROR_MESSAGES.CORS_ORIGIN_NOT_ALLOWED,
          HTTP_STATUS.FORBIDDEN,
          ERROR_CODES.CORS_ORIGIN_NOT_ALLOWED,
        ),
      );
    },
    credentials: true,
  }),
);

// 3. Security headers
app.use(helmet());

// 4. JSON parsing
app.use(express.json({ limit: JSON_BODY_LIMIT }));

// 5. Application health
app.get(HEALTH_PATH, (_req, res) => {
  res.status(HTTP_STATUS.OK).json({
    status: "ok",
    service: APP_NAME,
  });
});

// 6. Database readiness
app.get(READINESS_PATH, (_req, res) => {
  const databaseConnected = isDatabaseConnected();

  res.status(
    databaseConnected
      ? HTTP_STATUS.OK
      : HTTP_STATUS.SERVICE_UNAVAILABLE,
  ).json({
    status: databaseConnected ? "ready" : "not_ready",
    service: APP_NAME,
    dependencies: {
      database: databaseConnected ? "connected" : "disconnected",
    },
  });
});

// 7. API rate limiting
const apiRateLimiter = rateLimit({
  windowMs: appConfig.apiRateLimit.windowMs,
  limit: appConfig.apiRateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,

  handler: (_req, _res, next) => {
    next(
      new AppError(
        ERROR_MESSAGES.RATE_LIMIT_EXCEEDED,
        HTTP_STATUS.TOO_MANY_REQUESTS,
        ERROR_CODES.RATE_LIMIT_EXCEEDED,
      ),
    );
  },
});

// 8. Database connection for API requests
app.use(API_PREFIX, apiRateLimiter, requireDatabase);

// 9. API routes
app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/employees`, employeeRouter);
app.use(`${API_PREFIX}/schedules`, scheduleRouter);
app.use(`${API_PREFIX}/attendance`, attendanceRouter);

app.use(
  `${API_PREFIX}/employee/attendance`,
  employeeAttendanceRouter,
);

// 10. Scheduled attendance processing
// Authenticate before initiating a database connection.
app.get(CRON_ATTENDANCE_PATH, async (req, res, next) => {
  try {
    if (!env.CRON_SECRET) {
      throw new AppError(
        ERROR_MESSAGES.CRON_SECRET_NOT_CONFIGURED,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.CRON_SECRET_NOT_CONFIGURED,
      );
    }

    const authorization = req.headers.authorization;

    if (
      authorization !==
      `${CRON_AUTHORIZATION_PREFIX}${env.CRON_SECRET}`
    ) {
      throw new AppError(
        ERROR_MESSAGES.UNAUTHENTICATED,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    await ensureDatabaseConnection();

    await processPendingAttendanceDates();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: RESPONSE_MESSAGES.ATTENDANCE_PROCESSING_COMPLETED,
    });
  } catch (error) {
    next(error);
  }
});

// 11. Not-found middleware
app.use(notFoundMiddleware);

// 12. Central error handler
app.use(errorHandler);

export default app;
