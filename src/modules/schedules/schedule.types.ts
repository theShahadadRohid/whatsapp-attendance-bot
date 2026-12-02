import { Types } from "mongoose";

/**
 * Default working days for a newly created organization.
 * JavaScript weekday numbers: Sunday = 0, Saturday = 6.
 */
export const WORKING_DAYS = [0, 1, 2, 3, 4] as const;

/**
 * All valid weekday values. An organization may configure any combination
 * of Sunday through Saturday as its working days.
 */
export const DAYS_OF_WEEK = [0, 1, 2, 3, 4, 5, 6] as const;

export type WorkingDay = (typeof DAYS_OF_WEEK)[number];

export interface CheckInRules {
  officeStartTime: string;
  onTimeUntil: string;
  yellowLateUntil: string;
  redLateFrom: string;
  lateReasonRequired: boolean;
}

export interface CheckOutRules {
  earlyCheckoutBefore: string;
  normalCheckoutUntil: string;
  noteRequiredAfter: string;
  latestCheckoutTime: string;
  autoCheckoutEnabled: boolean;
  autoCheckoutTime: string;
  flagAutoCheckoutForReview: boolean;
}

export interface AbsenceRules {
  autoMarkAbsent: boolean;
  markAbsentAfter: string;
}

export interface CompanySchedule {
  organizationId?: Types.ObjectId;
  key: "company";

  /**
   * Legacy schedule snapshot retained for compatibility with existing
   * MongoDB documents. The authoritative timezone is
   * PlatformOrganization.settings.timezone.
   */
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
