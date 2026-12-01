import { Schema, model, type InferSchemaType } from "mongoose";
export const ORGANIZATION_STATUSES = [
  "active",
  "suspended",
  "cancelled",
] as const;

const officeLocationSchema = new Schema(
  {
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
  },
  {
    _id: false,
    versionKey: false,
  },
);

const organizationSettingsSchema = new Schema(
  {
    timezone: {
      type: String,
      required: true,
      trim: true,
      default: "Asia/Dhaka",
      maxlength: 100,
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      default: "BDT",
      minlength: 3,
      maxlength: 3,
    },
    officeLocation: {
      type: officeLocationSchema,
      default: undefined,
    },
    officeRadiusMeters: {
      type: Number,
      required: true,
      default: 40,
      min: 1,
      max: 1000,
    },
  },
  {
    _id: false,
    versionKey: false,
  },
);

const platformOrganizationSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 100,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    ownerAdminId: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
      default: null,
    },

    status: {
      type: String,
      enum: ORGANIZATION_STATUSES,
      required: true,
      default: "active",
    },

    settings: {
      type: organizationSettingsSchema,
      required: true,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "organizations",
  },
);

platformOrganizationSchema.index(
  { slug: 1 },
  {
    unique: true,
    name: "unique_organization_slug",
  },
);

platformOrganizationSchema.index(
  { ownerAdminId: 1 },
  {
    name: "organization_owner_admin",
  },
);

platformOrganizationSchema.index(
  { status: 1, createdAt: -1 },
  {
    name: "organization_status_created_at",
  },
);

export type PlatformOrganization = InferSchemaType<
  typeof platformOrganizationSchema
>;

export type OrganizationStatus =
  (typeof ORGANIZATION_STATUSES)[number];

export const PlatformOrganizationModel = model(
  "Organization",
  platformOrganizationSchema,
);
