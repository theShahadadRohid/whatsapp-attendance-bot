
import { randomUUID } from "node:crypto";
import { Types } from "mongoose";
import { DateTime } from "luxon";

import { logger } from "../../common/logging/logger.js";
import { APP_TIME_ZONE } from "../../constants/app.constants.js";
import { PlatformOrganizationModel } from "../platform/organizations/platform-organization.model.js";
import { CompanySchedule } from "../schedules/schedule.model.js";
import type { CompanySchedule as CompanyScheduleType } from "../schedules/schedule.types.js";
import { processDailyAttendance } from "./attendance.service.js";

const LOCK_DURATION_MS = 10 * 60 * 1000;

type ScheduleDocument = CompanyScheduleType & {
  _id: Types.ObjectId;
};

export async function processPendingAttendanceDates(
  shouldStop: () => boolean = () => false,
): Promise<void> {
  const schedules = (await CompanySchedule.find({
    key: "company",
    organizationId: { $type: "objectId" },
  }).sort({ _id: 1 })) as unknown as ScheduleDocument[];

  if (schedules.length === 0) {
    logger.warn(
      "No organization-scoped company schedules are available for attendance processing.",
    );
    return;
  }

  for (const schedule of schedules) {
    if (shouldStop()) {
      return;
    }

    await processOrganizationSchedule(schedule, shouldStop);
  }
}

async function processOrganizationSchedule(
  schedule: ScheduleDocument,
  shouldStop: () => boolean,
): Promise<void> {
  const organizationObjectId = schedule.organizationId;

  if (!organizationObjectId) {
    logger.warn(
      { scheduleId: schedule._id.toString() },
      "Skipping a schedule without an organization ID.",
    );
    return;
  }

  const organizationId = organizationObjectId.toString();
  const scheduleId = schedule._id;
  const now = new Date();
  const lockToken = randomUUID();

  // Acquire a separate processing lock for this organization's schedule.
  const lockResult = await CompanySchedule.updateOne(
    {
      _id: scheduleId,
      organizationId: organizationObjectId,
      key: "company",
      $or: [
        { attendanceProcessingLockExpiresAt: { $exists: false } },
        { attendanceProcessingLockExpiresAt: null },
        { attendanceProcessingLockExpiresAt: { $lte: now } },
      ],
    },
    {
      $set: {
        attendanceProcessingLockToken: lockToken,
        attendanceProcessingLockExpiresAt: new Date(
          now.getTime() + LOCK_DURATION_MS,
        ),
      },
    },
  );

  if (lockResult.matchedCount !== 1) {
    logger.warn(
      { organizationId },
      "Attendance processing is already running for this organization. Skipping it.",
    );
    return;
  }

  try {
    const lockedSchedule = (await CompanySchedule.findOne({
      _id: scheduleId,
      organizationId: organizationObjectId,
      attendanceProcessingLockToken: lockToken,
    })
      .lean()
      .exec()) as ScheduleDocument | null;

    if (!lockedSchedule) {
      throw new Error(
        `Could not reload the locked schedule for organization ${organizationId}.`,
      );
    }

    // The organization's settings are the authoritative timezone source.
    const organization = await PlatformOrganizationModel.findById(
      organizationObjectId,
    )
      .select("_id settings.timezone")
      .lean()
      .exec();

    if (!organization) {
      logger.warn(
        { organizationId },
        "Skipping attendance processing because the organization no longer exists.",
      );
      return;
    }

    const timeZone = organization.settings?.timezone || APP_TIME_ZONE;
    const currentDate = DateTime.now().setZone(timeZone);

    if (!currentDate.isValid) {
      throw new Error(`Invalid organization timezone: ${timeZone}`);
    }

    const yesterday = currentDate.minus({ days: 1 }).startOf("day");
    let nextDate: DateTime;

    if (!lockedSchedule.lastAttendanceProcessedDate) {
      nextDate = yesterday;
    } else {
      const lastProcessed = DateTime.fromISO(
        lockedSchedule.lastAttendanceProcessedDate,
        { zone: timeZone },
      );

      if (
        !lastProcessed.isValid ||
        lastProcessed.toFormat("yyyy-MM-dd") !==
          lockedSchedule.lastAttendanceProcessedDate
      ) {
        throw new Error(
          `Invalid last processed attendance date for organization ${organizationId}: ${lockedSchedule.lastAttendanceProcessedDate}`,
        );
      }

      nextDate = lastProcessed.plus({ days: 1 }).startOf("day");
    }

    while (
      !shouldStop() &&
      nextDate.toMillis() <= yesterday.toMillis()
    ) {
      const lockUpdate = await CompanySchedule.updateOne(
        {
          _id: scheduleId,
          organizationId: organizationObjectId,
          attendanceProcessingLockToken: lockToken,
        },
        {
          $set: {
            attendanceProcessingLockExpiresAt: new Date(
              Date.now() + LOCK_DURATION_MS,
            ),
          },
        },
      );

      if (lockUpdate.matchedCount !== 1) {
        throw new Error(
          `Lost attendance processing lock for organization ${organizationId}.`,
        );
      }

      const targetDate = nextDate.toFormat("yyyy-MM-dd");

      const result = await processDailyAttendance(
        organizationId,
        targetDate,
        new Date(),
      );

      const updateResult = await CompanySchedule.updateOne(
        {
          _id: scheduleId,
          organizationId: organizationObjectId,
          attendanceProcessingLockToken: lockToken,
        },
        {
          $set: {
            lastAttendanceProcessedDate: targetDate,
          },
        },
      );

      if (updateResult.matchedCount !== 1) {
        throw new Error(
          `Lost attendance processing lock while saving progress for organization ${organizationId}.`,
        );
      }

      logger.info(
        { organizationId, targetDate, timeZone, result },
        "Organization attendance date processed successfully.",
      );

      nextDate = nextDate.plus({ days: 1 });
    }
  } finally {
    try {
      await CompanySchedule.updateOne(
        {
          _id: scheduleId,
          organizationId: organizationObjectId,
          attendanceProcessingLockToken: lockToken,
        },
        {
          $unset: {
            attendanceProcessingLockToken: 1,
            attendanceProcessingLockExpiresAt: 1,
          },
        },
      );
    } catch (error) {
      logger.error(
        { err: error, organizationId },
        "Could not release the organization's attendance processing lock. It will expire automatically.",
      );
    }
  }
}
