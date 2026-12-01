import { ERROR_CODES } from "./error-codes.js";
import { ERROR_MESSAGES } from "./error-messages.js";
import { HTTP_STATUS } from "./error-status.js";
import { AppError } from "./app-error.js";
import type { ErrorDetail } from "./error.types.js";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function getErrorName(error: UnknownRecord): string {
  return typeof error.name === "string" ? error.name : "";
}

function getDuplicateDetails(error: UnknownRecord): ErrorDetail[] {
  const keyPattern = error.keyPattern;

  if (!isRecord(keyPattern)) {
    return [];
  }

  return Object.keys(keyPattern).map((field) => ({
    field,
    message: "This value is already in use.",
  }));
}

function getValidationDetails(error: UnknownRecord): ErrorDetail[] {
  const errors = error.errors;

  if (!isRecord(errors)) {
    return [];
  }

  return Object.keys(errors).map((field) => ({
    field,
    message: "The provided value is invalid.",
  }));
}

export function mapMongooseError(error: unknown): AppError | null {
  if (!isRecord(error)) {
    return null;
  }

  const name = getErrorName(error);

  // MongoDB duplicate key
  if (error.code === 11000) {
    return new AppError(
      ERROR_MESSAGES.DUPLICATE_RESOURCE,
      HTTP_STATUS.CONFLICT,
      ERROR_CODES.DUPLICATE_RESOURCE,
      getDuplicateDetails(error),
    );
  }

  // Mongoose validation
  if (name === "ValidationError") {
    return new AppError(
      ERROR_MESSAGES.DATABASE_VALIDATION_ERROR,
      HTTP_STATUS.UNPROCESSABLE_ENTITY,
      ERROR_CODES.DATABASE_VALIDATION_ERROR,
      getValidationDetails(error),
    );
  }

  // Invalid MongoDB ObjectId or cast
  if (name === "CastError") {
    return new AppError(
      ERROR_MESSAGES.INVALID_ID,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_ID,
    );
  }

  // Optimistic concurrency/version conflict
  if (name === "VersionError") {
    return new AppError(
      ERROR_MESSAGES.RESOURCE_VERSION_CONFLICT,
      HTTP_STATUS.CONFLICT,
      ERROR_CODES.RESOURCE_VERSION_CONFLICT,
    );
  }

  // MongoDB connectivity failures
  if (
    name === "MongoServerSelectionError" ||
    name === "MongoNetworkError" ||
    name === "MongoTimeoutError"
  ) {
    return new AppError(
      ERROR_MESSAGES.DATABASE_UNAVAILABLE,
      HTTP_STATUS.SERVICE_UNAVAILABLE,
      ERROR_CODES.DATABASE_UNAVAILABLE,
    );
  }

  return null;
}
