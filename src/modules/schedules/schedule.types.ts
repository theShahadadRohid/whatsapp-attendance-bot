import { Types } from "mongoose";

export const WORKING_DAYS = [0, 1, 2, 3, 4] as const;
export const DAYS_OF_WEEK = [0, 1, 2, 3, 4, 5, 6] as const;

export type WorkingDay = (typeof DAYS_OF_WEEK)[number];

export interface CheckInRules {
  officeStartTime: string;
  onTimeUntil: string;
  yellowLateUntil: string;
  redLateFrom: string;
  lateReasonRequired: boolean;
}

export interface CheckoutPolicy {
  earlyCheckoutBefore: string;
  normalCheckoutUntil: string;
}

export interface CheckOutRules {
  intern: CheckoutPolicy;
  normalEmployee: CheckoutPolicy;
  latestCheckoutTime: string;
  autoCheckoutEnabled: boolean;
  autoCheckoutTime: string;
  flagAutoCheckoutForReview: boolean;

  // Legacy fields retained for existing clients/documents.
  earlyCheckoutBefore: string;
  normalCheckoutUntil: string;
  noteRequiredAfter: string;
}

export interface AbsenceRules {
  autoMarkAbsent: boolean;
  markAbsentAfter: string;
}

export interface CompanySchedule {
  organizationId?: Types.ObjectId;
  key: "company";
  timeZone: string;
  workingDays: WorkingDay[];
  checkIn: CheckInRules;
  checkOut: CheckOutRules;
  absence: AbsenceRules;
  lastAttendanceProcessedDate?: string;
  attendanceProcessingLockToken?: string;
  attendanceProcessingLockExpiresAt?: Date;
}

export interface CreateHolidayInput {
  date: string;
  name: string;
  description?: string;
}

export interface UpdateHolidayInput {
  name?: string;
  description?: string | null;
}

export interface CompanyHoliday {
  organizationId?: Types.ObjectId;
  date: string;
  name: string;
  description?: string;
  createdBy?: Types.ObjectId;
}
