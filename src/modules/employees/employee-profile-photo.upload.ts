import multer from "multer";
import type { RequestHandler } from "express";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";

const MAX_PROFILE_PHOTO_SIZE = 4 * 1024 * 1024;

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_PROFILE_PHOTO_SIZE,
    files: 1,
  },

  fileFilter: (_req, file, callback) => {
    if (
      !ALLOWED_MIME_TYPES.includes(
        file.mimetype as (typeof ALLOWED_MIME_TYPES)[number],
      )
    ) {
      callback(
        new AppError(
          "Only JPEG, PNG, and WebP images are allowed.",
          400,
          ERROR_CODES.VALIDATION_ERROR,
        ),
      );

      return;
    }

    callback(null, true);
  },
});

function hasValidImageSignature(file: Express.Multer.File): boolean {
  const buffer = file.buffer;

  if (buffer.length < 12) {
    return false;
  }

  // JPEG
  if (
    file.mimetype === "image/jpeg" &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return true;
  }

  // PNG
  if (
    file.mimetype === "image/png" &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    )
  ) {
    return true;
  }

  // WebP
  if (
    file.mimetype === "image/webp" &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return true;
  }

  return false;
}

export const employeeProfilePhotoUpload: RequestHandler = (
  req,
  res,
  next,
) => {
  upload.single("photo")(req, res, (error: unknown) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          next(
            new AppError(
              "The uploaded image must be under 4 MB after compression.",
              413,
              ERROR_CODES.PAYLOAD_TOO_LARGE,
            ),
          );

          return;
        }

        next(
          new AppError(
            "The uploaded image could not be processed.",
            400,
            ERROR_CODES.VALIDATION_ERROR,
          ),
        );

        return;
      }

      next(error);
      return;
    }

    if (req.file && !hasValidImageSignature(req.file)) {
      next(
        new AppError(
          "The uploaded file is not a valid JPEG, PNG, or WebP image.",
          400,
          ERROR_CODES.VALIDATION_ERROR,
        ),
      );

      return;
    }

    next();
  });
};