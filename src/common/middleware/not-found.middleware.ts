
import type { RequestHandler } from "express";
import { AppError } from "../errors/app-error.js";
import { ERROR_CODES } from "../errors/error-codes.js";
import { ERROR_MESSAGES } from "../errors/error-messages.js";
import { HTTP_STATUS } from "../errors/error-status.js";

export const notFoundMiddleware: RequestHandler = (
  _req,
  _res,
  next,
) => {
  next(
    new AppError(
      ERROR_MESSAGES.ROUTE_NOT_FOUND,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.ROUTE_NOT_FOUND,
    ),
  );
};
