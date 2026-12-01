import { ZodError } from "zod";
import { AppError } from "./app-error.js";
import { ERROR_CODES } from "./error-codes.js";
import { ERROR_MESSAGES } from "./error-messages.js";
import { HTTP_STATUS } from "./error-status.js";
import { mapMongooseError } from "./mongoose-error.mapper.js";

import type { NormalizedError } from "./error.types.js";

function normalizeAppError(error: AppError): NormalizedError {
  return {
    statusCode: error.statusCode,
    code: error.code,
    message: error.message,
    details: error.details,
  };
}

function normalizeZodError(error: ZodError): NormalizedError {
  return {
    statusCode: HTTP_STATUS.BAD_REQUEST,
    code: ERROR_CODES.VALIDATION_ERROR,
    message: ERROR_MESSAGES.VALIDATION_ERROR,
    details: error.issues.map((issue) => ({
      field: issue.path.map(String).join(".") || "request",
      message: issue.message,
    })),
  };
}

function isInvalidJsonError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    typeof error === "object" &&
    error !== null &&
    "body" in error
  );
}

function normalizeInvalidJsonError(): NormalizedError {
  return {
    statusCode: HTTP_STATUS.BAD_REQUEST,
    code: ERROR_CODES.INVALID_JSON,
    message: ERROR_MESSAGES.INVALID_JSON,
    details: undefined,
  };
}

function normalizeUnknownError(): NormalizedError {
  return {
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    code: ERROR_CODES.INTERNAL_SERVER_ERROR,
    message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
    details: undefined,
  };
}

export function normalizeError(error: unknown): NormalizedError {
  if (error instanceof AppError) {
    return normalizeAppError(error);
  }

  if (error instanceof ZodError) {
    return normalizeZodError(error);
  }

  if (isInvalidJsonError(error)) {
    return normalizeInvalidJsonError();
  }

  const mongooseError = mapMongooseError(error);

  if (mongooseError) {
    return normalizeAppError(mongooseError);
  }

  return normalizeUnknownError();
}
