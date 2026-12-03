
import { Schema, model, type InferSchemaType } from "mongoose";
import { EMPLOYMENT_TYPES } from "./employee.types.js";

const homeLocationSchema = new Schema(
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

const profilePhotoSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
    versionKey: false,
  },
);

const employeeSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    employeeCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 30,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    nickname: {
      type: String,
      trim: true,
      maxlength: 40,
      default: undefined,
    },

    profilePhoto: {
      type: profilePhotoSchema,
      default: undefined,
    },

    designation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    officialEmail: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },

    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      select: false,
      default: undefined,
    },

    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      required: true,
    },

    homeLocation: {
      type: homeLocationSchema,
      default: undefined,
    },

    department: {
      type: String,
      trim: true,
      maxlength: 80,
      default: undefined,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      required: true,
    },

    mustChangePassword: {
      type: Boolean,
      default: false,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "employees",
  },
);

employeeSchema.index(
  {
    organizationId: 1,
    employeeCode: 1,
  },
  {
    unique: true,
    name: "unique_employee_code_per_organization",
  },
);

employeeSchema.index(
  {
    organizationId: 1,
    isActive: 1,
    fullName: 1,
  },
  {
    name: "organization_employee_listing",
  },
);

export type Employee = InferSchemaType<typeof employeeSchema>;

export const EmployeeModel = model("Employee", employeeSchema);
