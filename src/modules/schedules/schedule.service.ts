
import mongoose, { Types } from "mongoose";

import { AppError } from "../../common/errors/app-error.js";

import { PlatformOrganizationModel } from "../platform/organizations/platform-organization.model.js";

import {
  CompanyHoliday,
  CompanySchedule,
} from "./schedule.model.js";

import type {
  CreateHolidayPayload,
  UpdateCompanySchedulePayload,
  UpdateHolidayPayload,
} from "./schedule.schema.js";

const COMPANY_SCHEDULE_KEY = "company";

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function toOrganizationObjectId(organizationId: string): Types.ObjectId {
  if (!mongoose.isValidObjectId(organizationId)) {
    throw new AppError(
      "Invalid organization ID.",
      400,
      "INVALID_ORGANIZATION_ID",
    );
  }

  return new Types.ObjectId(organizationId);
}

/**
 * Returns the schedule belonging to one organization.
 * Creates its default schedule if it does not exist.
 * Uses the organization's configured timezone for new schedules.
 */
export async function getCompanySchedule(organizationId: string) {
  const organizationObjectId =
    toOrganizationObjectId(organizationId);

  const organization = await PlatformOrganizationModel.findById(
    organizationObjectId,
  )
    .select("settings.timezone")
    .lean();

  if (!organization) {
    throw new AppError(
      "Organization not found.",
      404,
      "ORGANIZATION_NOT_FOUND",
    );
  }

  const timeZone = organization.settings?.timezone ?? "Asia/Dhaka";

  return CompanySchedule.findOneAndUpdate(
    {
      organizationId: organizationObjectId,
      key: COMPANY_SCHEDULE_KEY,
    },
    {
      $setOnInsert: {
        organizationId: organizationObjectId,
        key: COMPANY_SCHEDULE_KEY,
        timeZone,
      },
    },
    {
      returnDocument: "after",
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );
}

/**
 * Updates one organization's schedule.
 */
export async function updateCompanySchedule(
  organizationId: string,
  input: UpdateCompanySchedulePayload,
) {
  const schedule = await getCompanySchedule(organizationId);

  schedule.set(input);

  return schedule.save();
}

/**
 * Creates a holiday for one organization.
 */
export async function createHoliday(
  organizationId: string,
  input: CreateHolidayPayload,
  createdBy?: string,
) {
  const organizationObjectId =
    toOrganizationObjectId(organizationId);

  try {
    const existingHoliday = await CompanyHoliday.findOne({
      organizationId: organizationObjectId,
      date: input.date,
    });

    if (existingHoliday) {
      throw new AppError(
        "A holiday already exists for this date.",
        409,
        "HOLIDAY_ALREADY_EXISTS",
      );
    }

    return await CompanyHoliday.create({
      organizationId: organizationObjectId,
      date: input.date,
      name: input.name,
      ...(input.description !== undefined && {
        description: input.description,
      }),
      ...(createdBy && {
        createdBy: new Types.ObjectId(createdBy),
      }),
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (isDuplicateKeyError(error)) {
      throw new AppError(
        "A holiday already exists for this date.",
        409,
        "HOLIDAY_ALREADY_EXISTS",
      );
    }

    throw error;
  }
}

/**
 * Lists holidays belonging to one organization.
 */
export async function listHolidays(organizationId: string) {
  const organizationObjectId =
    toOrganizationObjectId(organizationId);

  return CompanyHoliday.find({
    organizationId: organizationObjectId,
  }).sort({ date: 1 });
}

/**
 * Gets a holiday only if it belongs to the requested organization.
 */
export async function getHolidayById(
  organizationId: string,
  id: string,
) {
  const organizationObjectId =
    toOrganizationObjectId(organizationId);

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(
      "Invalid holiday ID.",
      400,
      "INVALID_HOLIDAY_ID",
    );
  }

  const holiday = await CompanyHoliday.findOne({
    _id: id,
    organizationId: organizationObjectId,
  });

  if (!holiday) {
    throw new AppError(
      "Holiday not found.",
      404,
      "HOLIDAY_NOT_FOUND",
    );
  }

  return holiday;
}

/**
 * Updates a holiday belonging to one organization.
 */
export async function updateHoliday(
  organizationId: string,
  id: string,
  input: UpdateHolidayPayload,
) {
  const holiday = await getHolidayById(organizationId, id);

  holiday.set(input);

  return holiday.save();
}

/**
 * Deletes a holiday belonging to one organization.
 */
export async function deleteHoliday(
  organizationId: string,
  id: string,
) {
  const holiday = await getHolidayById(organizationId, id);

  await holiday.deleteOne();

  return holiday;
}
