import "dotenv/config";
import { z } from "zod";

import { DEFAULT_PORT } from "../constants/app.constants.js";

const optionalString = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === ""
      ? undefined
      : value,
  z.string().trim().min(1).optional(),
);

const optionalSecret = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === ""
      ? undefined
      : value,
  z.string().trim().min(32).optional(),
);

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),

    PORT: z.coerce
      .number()
      .int()
      .min(1)
      .max(65535)
      .default(DEFAULT_PORT),

    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),

    CORS_ORIGINS: z
      .string()
      .default("http://localhost:5173"),

    API_RATE_LIMIT_MAX: z.coerce
      .number()
      .int()
      .positive()
      .default(100),

    API_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(900000),

    JWT_SECRET: z.string().min(32),

    CRON_SECRET: optionalSecret,

    ALLOW_DATABASE_DISCONNECTED: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),

    MONGODB_URI: optionalString,

    // Cloudinary
    CLOUDINARY_CLOUD_NAME: optionalString,
    CLOUDINARY_API_KEY: optionalString,
    CLOUDINARY_API_SECRET: optionalString,
  })
  .superRefine((data, context) => {
    if (
      data.NODE_ENV === "production" &&
      data.CRON_SECRET === undefined
    ) {
      context.addIssue({
        code: "custom",
        message: "CRON_SECRET is required in production.",
        path: ["CRON_SECRET"],
      });
    }

    const cloudinaryValues = [
      data.CLOUDINARY_CLOUD_NAME,
      data.CLOUDINARY_API_KEY,
      data.CLOUDINARY_API_SECRET,
    ];

    const configuredCount = cloudinaryValues.filter(
      (value) => value !== undefined,
    ).length;

    if (configuredCount !== 0 && configuredCount !== 3) {
      context.addIssue({
        code: "custom",
        message:
          "CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET must all be configured together.",
        path: ["CLOUDINARY_CLOUD_NAME"],
      });
    }
  });

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const issues = result.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid environment configuration:\n${issues}`);
}

export const env = result.data;