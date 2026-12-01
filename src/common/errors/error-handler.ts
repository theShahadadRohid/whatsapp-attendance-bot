import type { ErrorRequestHandler } from "express";
import { appConfig } from "../../config/app.config.js";
import { logger } from "../logging/logger.js";

import { normalizeError } from "./error-normalizer.js";
import { REQUEST_ID_HEADER } from "../../constants/app.constants.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const normalizedError = normalizeError(error);

  const requestIdValue = res.getHeader(REQUEST_ID_HEADER);
  const requestId =
    typeof requestIdValue === "string"
      ? requestIdValue
      : "unknown";

  logger.error(
    {
      err: error,
      statusCode: normalizedError.statusCode,
      code: normalizedError.code,
      requestId,
    },
    "Request failed",
  );

  const response = {
    success: false as const,
    error: {
      code: normalizedError.code,
      message: normalizedError.message,
      ...(normalizedError.details?.length
        ? { details: normalizedError.details }
        : {}),
    },
    meta: {
      requestId,
    },
  };

  res.status(normalizedError.statusCode).json(response);

  if (appConfig.environment !== "production") {
    logger.debug(
      { requestId, originalError: error },
      "Development error details",
    );
  }
};
