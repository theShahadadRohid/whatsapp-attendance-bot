import mongoose, { Schema } from "mongoose";

import type { AttendanceRecord } from "./attendance.types.js";

import {
  ATTENDANCE_STATUSES,
  ATTENDANCE_ACTION_METHODS,
  CHECK_IN_STATUSES,
  CHECK_OUT_STATUSES,
} from "./attendance.types.js";

const locationSchema = new Schema(
  {
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
  },
  {
    _id: false,
  },
);

const attendanceSchema = new Schema<AttendanceRecord>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: false,
      index: true,
    },

    employee: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },

    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    timeZone: {
      type: String,
      required: true,
      default: "Asia/Dhaka",
    },

    status: {
      type: String,
      enum: ATTENDANCE_STATUSES,
      required: true,
    },

    checkInAt: Date,

    checkInStatus: {
      type: String,
      enum: CHECK_IN_STATUSES,
    },

    checkInReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    checkInLocation: {
      type: locationSchema,
    },

    checkInMethod: {
      type: String,
      enum: ATTENDANCE_ACTION_METHODS,
    },

    checkInRecordedBy: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
    },

    checkOutAt: Date,

    checkOutStatus: {
      type: String,
      enum: CHECK_OUT_STATUSES,
    },

    checkOutNote: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    checkOutLocation: {
      type: locationSchema,
    },

    checkOutMethod: {
      type: String,
      enum: ATTENDANCE_ACTION_METHODS,
    },

    checkOutRecordedBy: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
    },

    isAutoCheckout: {
      type: Boolean,
      required: true,
      default: false,
    },

    needsReview: {
      type: Boolean,
      required: true,
      default: false,
    },

    reviewReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    reviewedAt: Date,

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
    },

    correctionReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    correctedAt: Date,

    correctedBy: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "attendance_records",
  },
);

// One attendance record per employee per organization per date.
// Legacy records without organizationId are excluded during migration.
attendanceSchema.index(
  {
    organizationId: 1,
    employee: 1,
    date: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      organizationId: { $type: "objectId" },
    },
    name: "unique_organization_employee_attendance_date",
  },
);

// Organization attendance listing.
attendanceSchema.index(
  {
    organizationId: 1,
    date: 1,
    status: 1,
  },
  {
    name: "organization_attendance_listing",
  },
);

// Organization attendance review listing.
attendanceSchema.index(
  {
    organizationId: 1,
    needsReview: 1,
    date: 1,
  },
  {
    name: "organization_attendance_reviews",
  },
);

export const Attendance =
  (mongoose.models.Attendance as
    | mongoose.Model<AttendanceRecord>
    | undefined) ||
  mongoose.model<AttendanceRecord>("Attendance", attendanceSchema);