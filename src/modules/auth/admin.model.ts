
import { Schema, model, type InferSchemaType } from "mongoose";

export const ADMIN_ROLES = ["super_admin", "manager"] as const;

const adminSchema = new Schema(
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

    // Platform-level role, not organization membership role.
    role: {
      type: String,
      enum: ADMIN_ROLES,
      required: true,
      default: "manager",
    },

    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    tokenVersion: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "admins",
  },
);

// Supports platform admin filtering and newest-first listing.
adminSchema.index(
  {
    role: 1,
    isActive: 1,
    createdAt: -1,
  },
  {
    name: "admin_role_status_created_at",
  },
);

export type Admin = InferSchemaType<typeof adminSchema>;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const AdminModel = model("Admin", adminSchema);
