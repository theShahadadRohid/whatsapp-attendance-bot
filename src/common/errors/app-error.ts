import { ERROR_CODES } from "./error-codes.js";
import { ERROR_MESSAGES } from "./error-messages.js";
import { HTTP_STATUS } from "./error-status.js";
import type { ErrorDetail } from "./error.types.js";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly isOperational = true;
  readonly details: ErrorDetail[] | undefined;

  constructor(
    message: string = ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
    statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    code: string = ERROR_CODES.INTERNAL_SERVER_ERROR,
    details?: ErrorDetail[],
  ) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
