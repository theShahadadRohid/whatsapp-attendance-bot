
import type { Types } from "mongoose";

export const ATTENDANCE_STATUSES = [
  "present",
  "late",
  "absent",
] as const;

export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export const CHECK_IN_STATUSES = [
  "on_time",
  "late_yellow",
  "late_red",
] as const;

export type CheckInStatus = (typeof CHECK_IN_STATUSES)[number];

export const CHECK_OUT_STATUSES = [
  "early",
  "normal",
  "late",
] as const;

export type CheckOutStatus = (typeof CHECK_OUT_STATUSES)[number];

export const CHECK_OUT_REASON_TYPES = [
  "personal_work",
  "work_related",
] as const;

export type CheckOutReasonType =
  (typeof CHECK_OUT_REASON_TYPES)[number];

export const ATTENDANCE_ACTION_METHODS = [
  "employee",
  "admin",
  "system",
] as const;

export type AttendanceActionMethod =
  (typeof ATTENDANCE_ACTION_METHODS)[number];

export interface AttendanceLocation {
  latitude: number;
  longitude: number;
}

export interface AttendanceRecord {
  organizationId?: Types.ObjectId;
  employee: Types.ObjectId;
  date: string;
  timeZone: string;

  status: AttendanceStatus;

  checkInAt?: Date;
  checkInStatus?: CheckInStatus;
  checkInReason?: string;
  checkInLocation?: AttendanceLocation;
  checkInMethod?: AttendanceActionMethod;
  checkInRecordedBy?: Types.ObjectId;

  checkOutAt?: Date;
  checkOutStatus?: CheckOutStatus;
  checkOutNote?: string;
  checkOutReasonType?: CheckOutReasonType | undefined;
  isHardWorking: boolean;
  checkOutLocation?: AttendanceLocation;
  checkOutMethod?: AttendanceActionMethod;
  checkOutRecordedBy?: Types.ObjectId;

  isAutoCheckout: boolean;
  needsReview: boolean;
  reviewReason?: string;

  reviewedAt?: Date;
  reviewedBy?: Types.ObjectId;

  correctionReason?: string;
  correctedAt?: Date;
  correctedBy?: Types.ObjectId;
}
