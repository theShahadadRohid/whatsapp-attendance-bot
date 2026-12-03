import mongoose, { Types } from "mongoose";
import {
  type Coordinates,
  validateLocationWithinRadius,
} from "../locations/location.service.js";
import { AppError } from "../../common/errors/app-error";
import { APP_TIME_ZONE } from "../../constants/app.constants";
import { EmployeeModel } from "../employees/employee.model";
import { OrganizationMembershipModel } from "../organizations/members/organization-membership.model.js";
import { PlatformOrganizationModel } from "../platform/organizations/platform-organization.model.js";
import {
  CompanyHoliday,
  CompanySchedule,
} from "../schedules/schedule.model";
import { Attendance } from "./attendance.model";
import type { CheckInPayload, CheckOutPayload, CorrectAttendancePayload } from "./attendance.schema";

import type { AttendanceActionMethod } from "./attendance.types.js";

function getLocalDateTime(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
  };
}

/**
 * Converts a local date/time in a timezone into a UTC Date.
 * Uses Intl rather than requiring an additional timezone package.
 */
function localDateTimeToUtc(
  date: string,
  time: string,
  timeZone: string,
): Date {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  const hour = Number(time.slice(0, 2));
  const minute = Number(time.slice(3, 5));

  const targetUtc = Date.UTC(
    year,
    month - 1,
    day,
    hour,
    minute,
    0,
  );

  let result = targetUtc;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const local = getLocalDateTime(new Date(result), timeZone);

    const localYear = Number(local.date.slice(0, 4));
    const localMonth = Number(local.date.slice(5, 7));
    const localDay = Number(local.date.slice(8, 10));
    const localHour = Number(local.time.slice(0, 2));
    const localMinute = Number(local.time.slice(3, 5));

    const representedUtc = Date.UTC(
      localYear,
      localMonth - 1,
      localDay,
      localHour,
      localMinute,
      0,
    );

    result += targetUtc - representedUtc;
  }

  return new Date(result);
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function isValidObjectId(id: string): boolean {
  return mongoose.isValidObjectId(id);
}

async function getActiveEmployee(
  employeeId: string,
  organizationId?: string,
) {
  if (!isValidObjectId(employeeId)) {
    throw new AppError(
      "Invalid employee ID.",
      400,
      "INVALID_EMPLOYEE_ID",
    );
  }

  const employee = await EmployeeModel.findOne({
    _id: employeeId,
    isActive: true,
    ...(organizationId && { organizationId }),
  });

  if (!employee) {
    throw new AppError(
      "Active employee not found in this organization.",
      404,
      "EMPLOYEE_NOT_FOUND",
    );
  }

  if (!employee.organizationId) {
    throw new AppError(
      "Employee organization has not been configured.",
      409,
      "EMPLOYEE_ORGANIZATION_NOT_CONFIGURED",
    );
  }

  const membership = await OrganizationMembershipModel.exists({
    organizationId: employee.organizationId,
    memberType: "employee",
    memberId: employee._id,
    status: "active",
  });

  if (!membership) {
    throw new AppError(
      "Employee does not have an active organization membership.",
      403,
      "EMPLOYEE_MEMBERSHIP_INACTIVE",
    );
  }

  return employee;
}

async function getCompanyRules(organizationId: string) {
  if (!isValidObjectId(organizationId)) {
    throw new AppError(
      "Invalid organization ID.",
      400,
      "INVALID_ORGANIZATION_ID",
    );
  }

  const organization = await PlatformOrganizationModel.findOne({
    _id: organizationId,
    status: "active",
  }).select("_id settings");

  if (!organization) {
    throw new AppError(
      "Active organization not found.",
      404,
      "ORGANIZATION_NOT_FOUND",
    );
  }

  const schedule = await CompanySchedule.findOne({
    organizationId: organization._id,
    key: "company",
  });

  if (!schedule) {
    throw new AppError(
      "Organization schedule has not been configured.",
      503,
      "ORGANIZATION_SCHEDULE_NOT_FOUND",
    );
  }

  return {
    schedule,
    timeZone: organization.settings?.timezone || APP_TIME_ZONE,
  };
}

async function ensureWorkingDay(
  organizationId: string,
  date: string,
  dayOfWeek: number,
  workingDays: number[],
) {
  if (!workingDays.includes(dayOfWeek)) {
    throw new AppError(
      "Attendance is not available on a weekly day off.",
      400,
      "NON_WORKING_DAY",
    );
  }

  const holiday = await CompanyHoliday.findOne({ organizationId, date });

  if (holiday) {
    throw new AppError(
      "Attendance is not available on a company holiday.",
      400,
      "COMPANY_HOLIDAY",
    );
  }
}

/**
 * Employee check-in.
 */
export async function checkInEmployee(
  organizationId: string,
  employeeId: string,
  input: CheckInPayload,
  now = new Date(),
  recordedByAdminId?: string,
) {
  if (recordedByAdminId && !isValidObjectId(recordedByAdminId)) {
    throw new AppError(
      "Invalid admin ID.",
      400,
      "INVALID_ADMIN_ID",
    );
  }
  const employee = await getActiveEmployee(employeeId, organizationId);
  const { schedule, timeZone } = await getCompanyRules(organizationId);
  const local = getLocalDateTime(now, timeZone);

  const weekday = new Date(`${local.date}T00:00:00.000Z`).getUTCDay();

  await ensureWorkingDay(
    organizationId,
    local.date,
    weekday,
    schedule.workingDays,
  );

  const existingAttendance = await Attendance.findOne({
    organizationId: employee.organizationId,
    employee: employee._id,
    date: local.date,
  });

  if (existingAttendance) {
    throw new AppError(
      "Attendance has already been recorded for today.",
      409,
      "ATTENDANCE_ALREADY_EXISTS",
    );
  }

  const checkInRules = schedule.checkIn;

  let checkInStatus: "on_time" | "late_yellow" | "late_red" =
    "on_time";

  let attendanceStatus: "present" | "late" = "present";

  if (local.time > checkInRules.onTimeUntil) {
    attendanceStatus = "late";

    checkInStatus =
      local.time <= checkInRules.yellowLateUntil
        ? "late_yellow"
        : "late_red";

    if (checkInRules.lateReasonRequired && !input.reason?.trim()) {
      throw new AppError(
        "A reason is required for late check-in.",
        400,
        "LATE_REASON_REQUIRED",
      );
    }
  }

  const checkInMethod: AttendanceActionMethod = recordedByAdminId
  ? "admin"
  : "employee";

  const attendanceData = {
  organizationId: employee.organizationId,
  employee: employee._id,
  date: local.date,
  timeZone,
  status: attendanceStatus,
  checkInAt: now,
  checkInStatus,
  ...(input.reason?.trim() && {
    checkInReason: input.reason.trim(),
  }),
  ...(input.location && {
    checkInLocation: input.location,
  }),
      checkInMethod,
    ...(recordedByAdminId && {
      checkInRecordedBy: new Types.ObjectId(recordedByAdminId),
    }),
  isAutoCheckout: false,
  needsReview: false,
};

  try {
    return await Attendance.create(attendanceData);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(
        "Attendance has already been recorded for today.",
        409,
        "ATTENDANCE_ALREADY_EXISTS",
      );
    }

    throw error;
  }
}

/**
 * Employee checkout.
 */

export async function checkOutEmployee(
  organizationId: string,
  employeeId: string,
  input: CheckOutPayload,
  now = new Date(),
  recordedByAdminId?: string,
) {
  if (recordedByAdminId && !isValidObjectId(recordedByAdminId)) {
    throw new AppError(
      "Invalid admin ID.",
      400,
      "INVALID_ADMIN_ID",
    );
  }

  const employee = await getActiveEmployee(employeeId, organizationId);
  const { schedule, timeZone } = await getCompanyRules(organizationId);
  const local = getLocalDateTime(now, timeZone);

  const attendance = await Attendance.findOne({
    organizationId: employee.organizationId,
    employee: employee._id,
    date: local.date,
  });

  if (!attendance || !attendance.checkInAt) {
    throw new AppError(
      "No check-in record found for today.",
      404,
      "CHECK_IN_NOT_FOUND",
    );
  }

  if (attendance.checkOutAt) {
    throw new AppError(
      "You have already checked out.",
      409,
      "ALREADY_CHECKED_OUT",
    );
  }

  if (now.getTime() <= attendance.checkInAt.getTime()) {
    throw new AppError(
      "Checkout must be after check-in.",
      400,
      "INVALID_CHECKOUT_TIME",
    );
  }

  const rules = schedule.checkOut;

  if (local.time > rules.latestCheckoutTime) {
    throw new AppError(
      "The allowed checkout time has passed.",
      400,
      "CHECKOUT_WINDOW_CLOSED",
    );
  }

  // Select checkout policy using the employee's designation.
  const isIntern =
    employee.designation.trim().toLowerCase() === "intern";

  const policy = isIntern
    ? rules.intern
    : rules.normalEmployee;

  let checkoutStatus: "early" | "normal" | "late";

  if (local.time < policy.earlyCheckoutBefore) {
    checkoutStatus = "early";
  } else if (local.time <= policy.normalCheckoutUntil) {
    checkoutStatus = "normal";
  } else {
    checkoutStatus = "late";
  }

  // Early and late checkout both require an explanation.
  if (
    (checkoutStatus === "early" || checkoutStatus === "late") &&
    !input.note?.trim()
  ) {
    throw new AppError(
      checkoutStatus === "early"
        ? "A reason is required for early checkout."
        : "A reason is required for late checkout.",
      400,
      "CHECKOUT_NOTE_REQUIRED",
    );
  }

  // Late checkout must have a reason category.
  if (checkoutStatus === "late" && !input.reasonType) {
    throw new AppError(
      "Please select a reason for late checkout.",
      400,
      "CHECKOUT_REASON_TYPE_REQUIRED",
    );
  }

  attendance.checkOutAt = now;
  attendance.checkOutStatus = checkoutStatus;

  if (input.note?.trim()) {
    attendance.checkOutNote = input.note.trim();
  }

  if (checkoutStatus === "late") {
    attendance.checkOutReasonType = input.reasonType;
    attendance.isHardWorking =
      input.reasonType === "work_related";
  } else {
    attendance.checkOutReasonType = undefined;
    attendance.isHardWorking = false;
  }

  attendance.isAutoCheckout = false;

  if (input.location) {
    attendance.checkOutLocation = input.location;
  }

  attendance.checkOutMethod = recordedByAdminId
    ? "admin"
    : "employee";

  if (recordedByAdminId) {
    attendance.checkOutRecordedBy = new Types.ObjectId(
      recordedByAdminId,
    );
  }

  return attendance.save();
}


function isValidCalendarDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  return (
    Number.isFinite(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
}

/**
 * Processes attendance for one company-local calendar date.
 *
 * Call this after the configured absence cutoff.
 * Existing check-ins are automatically checked out first.
 * Employees without check-ins are marked absent.
 */
export async function processDailyAttendance(
  organizationId: string,
  targetDate: string,
  processedAt = new Date(),
) {
  if (!isValidCalendarDate(targetDate)) {
    throw new AppError(
      "Invalid attendance date.",
      400,
      "INVALID_ATTENDANCE_DATE",
    );
  }

  const { schedule, timeZone } = await getCompanyRules(organizationId);

  const processedLocal = getLocalDateTime(processedAt, timeZone);

  if (
    `${processedLocal.date} ${processedLocal.time}` <=
    `${targetDate} ${schedule.absence.markAbsentAfter}`
  ) {
    throw new AppError(
      "Daily attendance cannot be processed before the absence cutoff.",
      400,
      "ATTENDANCE_CUTOFF_NOT_REACHED",
    );
  }

  const weekday = new Date(`${targetDate}T00:00:00.000Z`).getUTCDay();

  const workingDays: readonly number[] = schedule.workingDays;

if (!workingDays.includes(weekday)) {
    return {
      date: targetDate,
      skipped: true,
      reason: "NON_WORKING_DAY",
      autoCheckedOut: 0,
      markedAbsent: 0,
    };
  }

  const holiday = await CompanyHoliday.findOne({ organizationId, date: targetDate });

  if (holiday) {
    return {
      date: targetDate,
      skipped: true,
      reason: "COMPANY_HOLIDAY",
      autoCheckedOut: 0,
      markedAbsent: 0,
    };
  }

  const employees = await EmployeeModel.find({
    organizationId,
    isActive: true,
  }).select("_id");

  let autoCheckedOut = 0;
  let markedAbsent = 0;

  const autoCheckoutAt = localDateTimeToUtc(
    targetDate,
    schedule.checkOut.autoCheckoutTime,
    timeZone,
  );

  for (const employee of employees) {
    const existing = await Attendance.findOne({
      organizationId: new Types.ObjectId(organizationId),
      employee: employee._id,
      date: targetDate,
    });

    if (existing?.checkInAt && !existing.checkOutAt) {
      if (schedule.checkOut.autoCheckoutEnabled) {
        existing.checkOutAt = autoCheckoutAt;
existing.checkOutStatus = "normal";
existing.checkOutMethod = "system";
existing.isAutoCheckout = true;
        existing.needsReview =
          schedule.checkOut.flagAutoCheckoutForReview;
        existing.reviewReason = "Automatically checked out at end of day.";

        await existing.save();
        autoCheckedOut += 1;
      }

      continue;
    }

    if (!existing && schedule.absence.autoMarkAbsent) {
      try {
        await Attendance.create({
          organizationId: new Types.ObjectId(organizationId),
          employee: employee._id,
          date: targetDate,
          timeZone,
          status: "absent",
          isAutoCheckout: false,
          needsReview: false,
        });

        markedAbsent += 1;
      } catch (error) {
        // Another process may have created the daily record concurrently.
        if (!isDuplicateKeyError(error)) {
          throw error;
        }
      }
    }
  }

  return {
    date: targetDate,
    skipped: false,
    autoCheckedOut,
    markedAbsent,
  };
}

/**
 * Marks an automatically checked-out record as reviewed.
 */
export async function reviewAttendance(
  organizationId: string,
  attendanceId: string,
  adminId: string,
) {
  if (!isValidObjectId(attendanceId) || !isValidObjectId(adminId)) {
    throw new AppError(
      "Invalid attendance or admin ID.",
      400,
      "INVALID_ID",
    );
  }

  const attendance = await Attendance.findOne({
    _id: attendanceId,
    organizationId,
  });

  if (!attendance) {
    throw new AppError(
      "Attendance record not found.",
      404,
      "ATTENDANCE_NOT_FOUND",
    );
  }

  if (!attendance.needsReview) {
    throw new AppError(
      "This attendance record does not require review.",
      400,
      "REVIEW_NOT_REQUIRED",
    );
  }

  attendance.needsReview = false;
  attendance.reviewedAt = new Date();
  attendance.reviewedBy = new Types.ObjectId(adminId);

  return attendance.save();
}


interface AttendanceListOptions {
  date?: string;
  status?: string;
  page?: string;
  limit?: string;
  search?: string;
}

function validateDashboardDate(date: string): void {
  if (!isValidCalendarDate(date)) {
    throw new AppError(
      "Invalid attendance date.",
      400,
      "INVALID_ATTENDANCE_DATE",
    );
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Returns the daily attendance summary and employees
 * who do not have an attendance record for that date.
 */

export async function getAttendanceDashboard(
  organizationId: string,
  date?: string,
) {
  const { timeZone } = await getCompanyRules(organizationId);

  const targetDate = date ?? getLocalDateTime(new Date(), timeZone).date;

  validateDashboardDate(targetDate);

  const [employees, records, rankedRecords] = await Promise.all([
    EmployeeModel.find({ organizationId, isActive: true })
      .select(
        "_id employeeCode fullName nickname profilePhoto phoneNumber employmentType department",
      )
      .sort({ fullName: 1 }),

    Attendance.find({ organizationId, date: targetDate }).select(
      "employee status",
    ),

    Attendance.find({
      organizationId,
      date: targetDate,
      checkInAt: { $exists: true, $ne: null },
    })
      .select("employee checkInAt checkOutAt isAutoCheckout")
      .populate<{
        employee: {
          _id: Types.ObjectId;
          employeeCode: string;
          fullName: string;
          nickname?: string | null;
          profilePhoto?: { url: string } | null;
          phoneNumber: string;
        } | null;
      }>(
        "employee",
        "_id employeeCode fullName nickname profilePhoto phoneNumber",
      )
      .lean(),
  ]);

  const activeEmployeeIds = new Set(
    employees.map((employee) => employee._id.toString()),
  );

  const activeRecords = records.filter((record) =>
    activeEmployeeIds.has(record.employee.toString()),
  );

  const recordedEmployeeIds = new Set(
    activeRecords.map((record) => record.employee.toString()),
  );

  const notCheckedInEmployees = employees.filter(
    (employee) => !recordedEmployeeIds.has(employee._id.toString()),
  );

  const checkedInRecords = rankedRecords.filter(
    (record) => record.checkInAt,
  );

  const attendanceDayComplete =
    checkedInRecords.length > 0 &&
    checkedInRecords.every((record) => Boolean(record.checkOutAt));

  const topAttendanceEmployees = attendanceDayComplete
    ? rankedRecords
        .filter(
          (record) =>
            record.checkInAt &&
            record.checkOutAt &&
            !record.isAutoCheckout &&
            record.employee,
        )
        .map((record) => ({
          employee: {
            _id: record.employee!._id.toString(),
            employeeCode: record.employee!.employeeCode,
            fullName: record.employee!.fullName,
            nickname: record.employee!.nickname ?? null,
            profilePhoto: record.employee!.profilePhoto
              ? { url: record.employee!.profilePhoto.url }
              : null,
            phoneNumber: record.employee!.phoneNumber,
          },
          durationMinutes: Math.max(
            0,
            Math.floor(
              (new Date(record.checkOutAt!).getTime() -
                new Date(record.checkInAt!).getTime()) /
                60000,
            ),
          ),
        }))
        .sort((a, b) => b.durationMinutes - a.durationMinutes)
        .slice(0, 3)
    : [];

  return {
    date: targetDate,
    summary: {
      totalEmployees: employees.length,
      present: activeRecords.filter((record) => record.status === "present")
        .length,
      late: activeRecords.filter((record) => record.status === "late").length,
      absent: activeRecords.filter((record) => record.status === "absent")
        .length,
      notCheckedIn: notCheckedInEmployees.length,
    },
    notCheckedInEmployees,
    attendanceDayComplete,
    topAttendanceEmployees,
  };
}


/**
 * Returns paginated attendance records with optional filters.
 */


export async function listAttendanceRecords(
  organizationId: string,
  options: AttendanceListOptions = {},
) {
  const { timeZone } = await getCompanyRules(organizationId);

  const targetDate =
    options.date ?? getLocalDateTime(new Date(), timeZone).date;

  validateDashboardDate(targetDate);

  const page = Number(options.page ?? 1);
  const limit = Number(options.limit ?? 20);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw new AppError(
      "Invalid pagination parameters.",
      400,
      "INVALID_PAGINATION",
    );
  }

  const allowedStatuses = ["present", "late", "absent"] as const;

  if (
    options.status &&
    !allowedStatuses.includes(
      options.status as (typeof allowedStatuses)[number],
    )
  ) {
    throw new AppError(
      "Invalid attendance status.",
      400,
      "INVALID_ATTENDANCE_STATUS",
    );
  }

  const filter: {
    organizationId: Types.ObjectId;
    date: string;
    status?: (typeof allowedStatuses)[number];
    employee?: { $in: Types.ObjectId[] };
  } = {
    organizationId: new Types.ObjectId(organizationId),
    date: targetDate,
  };

  if (options.status) {
    filter.status = options.status as (typeof allowedStatuses)[number];
  }

  if (options.search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(options.search.trim()),
      "i",
    );

    const matchingEmployees = await EmployeeModel.find({
      organizationId,
      isActive: true,
      $or: [
        { employeeCode: searchRegex },
        { fullName: searchRegex },
        { nickname: searchRegex },
        { phoneNumber: searchRegex },
      ],
    }).distinct("_id");

    if (matchingEmployees.length === 0) {
      return {
        date: targetDate,
        records: [],
        pagination: {
          page,
          limit,
          totalRecords: 0,
          totalPages: 0,
        },
      };
    }

    filter.employee = { $in: matchingEmployees };
  }

  const allRecords = await Attendance.find(filter).populate(
    "employee",
    "employeeCode fullName nickname profilePhoto phoneNumber employmentType department",
  );

  allRecords.sort((first, second) => {
    const firstCheckIn = first.checkInAt
      ? new Date(first.checkInAt).getTime()
      : Number.MAX_SAFE_INTEGER;

    const secondCheckIn = second.checkInAt
      ? new Date(second.checkInAt).getTime()
      : Number.MAX_SAFE_INTEGER;

    if (firstCheckIn !== secondCheckIn) {
      return firstCheckIn - secondCheckIn;
    }

    return first._id.toString().localeCompare(second._id.toString());
  });

  const totalRecords = allRecords.length;

  const records = allRecords.slice(
    (page - 1) * limit,
    page * limit,
  );

  return {
    date: targetDate,
    records,
    pagination: {
      page,
      limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
    },
  };
}



interface EmployeeAttendanceHistoryOptions {
  from?: string;
  to?: string;
  page?: string;
  limit?: string;
}

/**
 * Returns paginated attendance history for one employee.
 * Inactive employees' historical records are also supported.
 */

export async function getEmployeeAttendanceHistory(
  organizationId: string,
  employeeId: string,
  options: EmployeeAttendanceHistoryOptions = {},
) {
  if (!isValidObjectId(employeeId)) {
    throw new AppError(
      "Invalid employee ID.",
      400,
      "INVALID_EMPLOYEE_ID",
    );
  }

  const employee = await EmployeeModel.findOne({
    _id: employeeId,
    organizationId,
  }).select(
    "_id employeeCode fullName nickname profilePhoto phoneNumber employmentType department isActive",
  );

  if (!employee) {
    throw new AppError(
      "Employee not found.",
      404,
      "EMPLOYEE_NOT_FOUND",
    );
  }

  if (options.from) {
    validateDashboardDate(options.from);
  }

  if (options.to) {
    validateDashboardDate(options.to);
  }

  if (options.from && options.to && options.from > options.to) {
    throw new AppError(
      "Start date cannot be later than end date.",
      400,
      "INVALID_DATE_RANGE",
    );
  }

  const page = Number(options.page ?? 1);
  const limit = Number(options.limit ?? 20);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw new AppError(
      "Invalid pagination parameters.",
      400,
      "INVALID_PAGINATION",
    );
  }

  const attendanceFilter: {
    organizationId: Types.ObjectId;
    employee: Types.ObjectId;
    date?: {
      $gte?: string;
      $lte?: string;
    };
  } = {
    organizationId: new Types.ObjectId(organizationId),
    employee: employee._id,
  };

  if (options.from || options.to) {
    attendanceFilter.date = {
      ...(options.from && { $gte: options.from }),
      ...(options.to && { $lte: options.to }),
    };
  }

  const [records, totalRecords] = await Promise.all([
    Attendance.find(attendanceFilter)
      .sort({ date: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Attendance.countDocuments(attendanceFilter),
  ]);

  return {
    employee,
    filters: {
      from: options.from ?? null,
      to: options.to ?? null,
    },
    records,
    pagination: {
      page,
      limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
    },
  };
}



export async function getMyEmployeeAttendanceHistory(
  employeeId: string,
  options: EmployeeAttendanceHistoryOptions = {},
) {
  const employee = await getActiveEmployee(employeeId);
  return getEmployeeAttendanceHistory(
    employee.organizationId.toString(),
    employeeId,
    options,
  );
}

interface AttendanceReviewOptions {
  date?: string;
  page?: string;
  limit?: string;
}

/**
 * Returns paginated attendance records requiring manager review.
 */

export async function getAttendanceReviewQueue(
  organizationId: string,
  options: AttendanceReviewOptions = {},
) {
  if (options.date) {
    validateDashboardDate(options.date);
  }

  const page = Number(options.page ?? 1);
  const limit = Number(options.limit ?? 20);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw new AppError(
      "Invalid pagination parameters.",
      400,
      "INVALID_PAGINATION",
    );
  }

  const filter: {
    organizationId: Types.ObjectId;
    needsReview: boolean;
    date?: string;
  } = {
    organizationId: new Types.ObjectId(organizationId),
    needsReview: true,
  };

  if (options.date) {
    filter.date = options.date;
  }

  const [records, totalRecords] = await Promise.all([
    Attendance.find(filter)
      .populate(
        "employee",
        "employeeCode fullName nickname profilePhoto phoneNumber employmentType department",
      )
      .sort({ date: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Attendance.countDocuments(filter),
  ]);

  return {
    filters: {
      date: options.date ?? null,
    },
    records,
    pagination: {
      page,
      limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
    },
  };
}




/**
 * Allows an authorized manager to correct an attendance record.
 * All corrections are recorded with the manager's ID and reason.
 */

export async function correctAttendance(
  organizationId: string,
  attendanceId: string,
  adminId: string,
  input: CorrectAttendancePayload,
) {
  if (!isValidObjectId(attendanceId) || !isValidObjectId(adminId)) {
    throw new AppError(
      "Invalid attendance or admin ID.",
      400,
      "INVALID_ID",
    );
  }

  const attendance = await Attendance.findOne({
    _id: attendanceId,
    organizationId,
  });

  if (!attendance) {
    throw new AppError(
      "Attendance record not found.",
      404,
      "ATTENDANCE_NOT_FOUND",
    );
  }

  const { schedule, timeZone: organizationTimeZone } =
    await getCompanyRules(organizationId);

  const timeZone = attendance.timeZone || organizationTimeZone;

  const employee = await EmployeeModel.findById(
    attendance.employee,
  ).select("designation");

  const isIntern =
    employee?.designation?.trim().toLowerCase() === "intern";

  const checkoutPolicy = isIntern
    ? schedule.checkOut.intern
    : schedule.checkOut.normalEmployee;

  const correctedCheckIn = input.checkInAt
    ? new Date(input.checkInAt)
    : attendance.checkInAt;

  const correctedCheckOut = input.checkOutAt
    ? new Date(input.checkOutAt)
    : attendance.checkOutAt;

  if (!correctedCheckIn) {
    throw new AppError(
      "A check-in time is required before checkout can be recorded.",
      400,
      "CHECK_IN_REQUIRED",
    );
  }

  const checkInLocal = getLocalDateTime(
    correctedCheckIn,
    timeZone,
  );

  if (checkInLocal.date !== attendance.date) {
    throw new AppError(
      "Corrected check-in must belong to the attendance date.",
      400,
      "INVALID_CHECK_IN_DATE",
    );
  }

  if (correctedCheckOut) {
    const checkOutLocal = getLocalDateTime(
      correctedCheckOut,
      timeZone,
    );

    if (checkOutLocal.date !== attendance.date) {
      throw new AppError(
        "Corrected checkout must belong to the attendance date.",
        400,
        "INVALID_CHECK_OUT_DATE",
      );
    }

    if (
      correctedCheckOut.getTime() <= correctedCheckIn.getTime()
    ) {
      throw new AppError(
        "Checkout must be after check-in.",
        400,
        "INVALID_CHECKOUT_TIME",
      );
    }
  }

  // Recalculate check-in status.
  let checkInStatus: "on_time" | "late_yellow" | "late_red" =
    "on_time";

  let attendanceStatus: "present" | "late" = "present";

  if (checkInLocal.time > schedule.checkIn.onTimeUntil) {
    attendanceStatus = "late";

    checkInStatus =
      checkInLocal.time <= schedule.checkIn.yellowLateUntil
        ? "late_yellow"
        : "late_red";
  }

  attendance.checkInAt = correctedCheckIn;
  attendance.checkInStatus = checkInStatus;
  attendance.status = attendanceStatus;

  if (correctedCheckOut) {
    const checkOutLocal = getLocalDateTime(
      correctedCheckOut,
      timeZone,
    );

    let checkoutStatus: "early" | "normal" | "late";

    if (
      checkOutLocal.time < checkoutPolicy.earlyCheckoutBefore
    ) {
      checkoutStatus = "early";
    } else if (
      checkOutLocal.time <= checkoutPolicy.normalCheckoutUntil
    ) {
      checkoutStatus = "normal";
    } else {
      checkoutStatus = "late";
    }

    attendance.checkOutAt = correctedCheckOut;
    attendance.checkOutStatus = checkoutStatus;

    attendance.isHardWorking =
      checkoutStatus === "late" &&
      attendance.checkOutReasonType === "work_related";

    if (checkoutStatus !== "late") {
      attendance.checkOutReasonType = undefined;
      attendance.isHardWorking = false;
    }

    if (input.checkOutAt) {
      attendance.isAutoCheckout = false;
    }
  }

  attendance.correctionReason = input.reason;
  attendance.correctedAt = new Date();
  attendance.correctedBy = new Types.ObjectId(adminId);

  return attendance.save();
}





const REMOTE_LOCATION_RADIUS_METERS = 25;

const MINIMUM_CHECKOUT_DELAY_MS = 60 * 60 * 1000;

/**
 * Validates an employee's GPS location based on their employment type.
 *
 * Office employees must be within the company office geofence.
 * Remote employees must be within their registered home geofence.
 */
async function validateEmployeeWorkLocation(
  employeeId: string,
  employeeLocation: Coordinates | undefined,
) {
  if (!employeeLocation) {
    throw new AppError(
      "Location is required for attendance.",
      400,
      "LOCATION_REQUIRED",
    );
  }

  const employee = await getActiveEmployee(employeeId);
  const organization = await PlatformOrganizationModel.findOne({
    _id: employee.organizationId,
    status: "active",
  }).select("settings");

  if (!organization) {
    throw new AppError(
      "Your organization is not active.",
      403,
      "ORGANIZATION_INACTIVE",
    );
  }

  if (employee.employmentType === "office") {
    const officeLocation = organization.settings?.officeLocation;

    if (!officeLocation) {
      throw new AppError(
        "Your organization's office location has not been configured.",
        503,
        "OFFICE_LOCATION_NOT_CONFIGURED",
      );
    }

    return validateLocationWithinRadius(
      employeeLocation,
      {
        latitude: officeLocation.latitude,
        longitude: officeLocation.longitude,
      },
      organization.settings.officeRadiusMeters,
      "Sorry, you are not within the office location.",
      "OUTSIDE_OFFICE_LOCATION",
    );
  }

  if (employee.employmentType === "remote") {
    if (!employee.homeLocation) {
      throw new AppError(
        "Your registered home location has not been configured. Please contact your administrator.",
        409,
        "REMOTE_HOME_LOCATION_NOT_CONFIGURED",
      );
    }

    return validateLocationWithinRadius(
      employeeLocation,
      {
        latitude: employee.homeLocation.latitude,
        longitude: employee.homeLocation.longitude,
      },
      REMOTE_LOCATION_RADIUS_METERS,
      "You must be within 25 metres of your registered home location.",
      "OUTSIDE_HOME_LOCATION",
    );
  }

  throw new AppError(
    "Invalid employee employment type.",
    400,
    "INVALID_EMPLOYMENT_TYPE",
  );
}

/**
 * Employee check-in with employment-type-based GPS validation.
 */
export async function checkInEmployeeFromOffice(
  employeeId: string,
  input: CheckInPayload,
  now = new Date(),
) {
  await validateEmployeeWorkLocation(employeeId, input.location);

  const employee = await getActiveEmployee(employeeId);
  return checkInEmployee(
    employee.organizationId.toString(),
    employeeId,
    input,
    now,
  );
}

/**
 * Employee checkout with employment-type-based GPS validation.
 */
export async function checkOutEmployeeFromOffice(
  employeeId: string,
  input: CheckOutPayload,
  now = new Date(),
) {
  await validateEmployeeWorkLocation(employeeId, input.location);

  const todayAttendance = await getEmployeeTodayAttendance(
    employeeId,
    now,
  );

  const attendance = todayAttendance.attendance;

  if (attendance?.checkInAt) {
    const checkInTime = new Date(attendance.checkInAt).getTime();

    const checkoutAvailableAt =
      checkInTime + MINIMUM_CHECKOUT_DELAY_MS;

    if (now.getTime() < checkoutAvailableAt) {
      throw new AppError(
        "You can check out only after completing 1 hour from check-in.",
        400,
        "CHECKOUT_TOO_EARLY",
      );
    }
  }

  const employee = await getActiveEmployee(employeeId);
  return checkOutEmployee(
    employee.organizationId.toString(),
    employeeId,
    input,
    now,
  );
}


export async function getEmployeeTodayAttendance(
  employeeId: string,
  now = new Date(),
) {
  const employee = await getActiveEmployee(employeeId);
  const organizationId = employee.organizationId.toString();
  const { timeZone } = await getCompanyRules(organizationId);

  const today = getLocalDateTime(now, timeZone);

  const attendance = await Attendance.findOne({
    organizationId: employee.organizationId,
    employee: employee._id,
    date: today.date,
  });

  return {
    date: today.date,
    timeZone,
    attendance,
  };
}