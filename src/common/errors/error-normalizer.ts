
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

function normalizeJwtError(error: unknown): NormalizedError | null {
  if (!(error instanceof Error)) {
    return null;
  }

  if (error.name === "TokenExpiredError") {
    return {
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.TOKEN_EXPIRED,
      message: ERROR_MESSAGES.TOKEN_EXPIRED,
      details: undefined,
    };
  }

  if (
    error.name === "JsonWebTokenError" ||
    error.name === "NotBeforeError"
  ) {
    return {
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.INVALID_TOKEN,
      message: ERROR_MESSAGES.INVALID_TOKEN,
      details: undefined,
    };
  }

  return null;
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

function normalizePayloadTooLargeError(
  error: unknown,
): NormalizedError | null {
  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    return {
      statusCode: HTTP_STATUS.PAYLOAD_TOO_LARGE,
      code: ERROR_CODES.PAYLOAD_TOO_LARGE,
      message: ERROR_MESSAGES.PAYLOAD_TOO_LARGE,
      details: undefined,
    };
  }

  return null;
}

export function normalizeError(error: unknown): NormalizedError {
  if (error instanceof AppError) {
    return normalizeAppError(error);
  }

  if (error instanceof ZodError) {
    return normalizeZodError(error);
  }

  const jwtError = normalizeJwtError(error);

  if (jwtError) {
    return jwtError;
  }

  if (isInvalidJsonError(error)) {
    return normalizeInvalidJsonError();
  }

  const payloadTooLargeError = normalizePayloadTooLargeError(error);

if (payloadTooLargeError) {
  return payloadTooLargeError;
}

  const mongooseError = mapMongooseError(error);

  if (mongooseError) {
    return normalizeAppError(mongooseError);
  }

  return normalizeUnknownError();
}
