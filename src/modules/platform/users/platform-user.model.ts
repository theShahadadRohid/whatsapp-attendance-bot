
import { Schema, model, type InferSchemaType } from "mongoose";

export const PLATFORM_ROLES = [
  "platform_owner",
  "platform_admin",
  "platform_support",
] as const;

const platformUserSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: PLATFORM_ROLES,
      required: true,
    },

    permissions: {
      type: [String],
      default: [],
    },

    tokenVersion: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "platform_users",
  },
);

platformUserSchema.index(
  { role: 1 },
  {
    unique: true,
    partialFilterExpression: {
      role: "platform_owner",
    },
    name: "unique_platform_owner",
  },
);

export type PlatformUser = InferSchemaType<typeof platformUserSchema>;
export type PlatformRole = (typeof PLATFORM_ROLES)[number];

export const PlatformUserModel = model(
  "PlatformUser",
  platformUserSchema,
);
