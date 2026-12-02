
import { Types } from "mongoose";
import { DateTime } from "luxon";

import { logger } from "../../common/logging/logger.js";
import { APP_TIME_ZONE } from "../../constants/app.constants.js";
import { PlatformOrganizationModel } from "../platform/organizations/platform-organization.model.js";
import { CompanySchedule } from "../schedules/schedule.model.js";
import { processPendingAttendanceDates } from "./attendance.processor.js";

const RETRY_DELAY_MS = 5 * 60 * 1000;

type ProcessingReason = "startup_catch_up" | "scheduled" | "retry";

export async function startAttendanceScheduler(): Promise<
  () => Promise<void>
> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let isStopped = false;
  let activeProcessing: Promise<boolean> | undefined;

  const runProcessing = (
    reason: ProcessingReason,
  ): Promise<boolean> => {
    if (isStopped) {
      return Promise.resolve(false);
    }

    if (activeProcessing) {
      logger.warn(
        { reason },
        "Attendance processing is already running.",
      );
      return Promise.resolve(false);
    }

    const currentRun = (async (): Promise<boolean> => {
      try {
        await processPendingAttendanceDates(() => isStopped);

        logger.info(
          { reason },
          "Attendance recovery process completed.",
        );

        return true;
      } catch (error) {
        logger.error(
          { err: error, reason },
          "Attendance processing failed.",
        );

        return false;
      }
    })();

    activeProcessing = currentRun;

    void currentRun.finally(() => {
      if (activeProcessing === currentRun) {
        activeProcessing = undefined;
      }
    });

    return currentRun;
  };

  const scheduleRetry = (): void => {
    if (isStopped) {
      return;
    }

    logger.warn(
      { retryAfterMs: RETRY_DELAY_MS },
      "Attendance processing will be retried.",
    );

    timer = setTimeout(() => {
      void (async () => {
        const succeeded = await runProcessing("retry");

        if (succeeded) {
          await scheduleNextRun();
        } else {
          scheduleRetry();
        }
      })();
    }, RETRY_DELAY_MS);
  };

  const scheduleNextRun = async (): Promise<void> => {
    if (isStopped) {
      return;
    }

    try {
      const organizationIds = (await CompanySchedule.distinct(
        "organizationId",
        {
          key: "company",
          organizationId: { $type: "objectId" },
        },
      ).exec()) as Types.ObjectId[];

      const organizations =
        organizationIds.length > 0
          ? await PlatformOrganizationModel.find({
              _id: { $in: organizationIds },
            })
              .select("_id settings.timezone")
              .lean()
              .exec()
          : [];

      const now = DateTime.now();
      let earliestNextRun: DateTime | undefined;
      let earliestTimeZone = APP_TIME_ZONE;

      if (organizations.length === 0) {
        const fallbackNow = now.setZone(APP_TIME_ZONE);

        if (!fallbackNow.isValid) {
          throw new Error(
            `Invalid fallback scheduler timezone: ${APP_TIME_ZONE}`,
          );
        }

        earliestNextRun = fallbackNow
          .startOf("day")
          .plus({ days: 1 });
      } else {
        for (const organization of organizations) {
          const timeZone =
            organization.settings?.timezone || APP_TIME_ZONE;

          const localNow = now.setZone(timeZone);

          if (!localNow.isValid) {
            logger.error(
              {
                organizationId: organization._id.toString(),
                timeZone,
              },
              "Skipping an organization with an invalid scheduler timezone.",
            );
            continue;
          }

          const nextRun = localNow
            .startOf("day")
            .plus({ days: 1 });

          if (
            !earliestNextRun ||
            nextRun.toMillis() < earliestNextRun.toMillis()
          ) {
            earliestNextRun = nextRun;
            earliestTimeZone = timeZone;
          }
        }
      }

      if (!earliestNextRun) {
        throw new Error(
          "Could not calculate the next attendance processing time for any organization.",
        );
      }

      const delay = Math.max(
        0,
        earliestNextRun.toMillis() - now.toMillis(),
      );

      logger.info(
        {
          nextRun: earliestNextRun.toISO(),
          timeZone: earliestTimeZone,
          delay,
        },
        "Next attendance processing scheduled.",
      );

      timer = setTimeout(() => {
        void (async () => {
          const succeeded = await runProcessing("scheduled");

          if (succeeded) {
            await scheduleNextRun();
          } else {
            scheduleRetry();
          }
        })();
      }, delay);
    } catch (error) {
      logger.error(
        { err: error },
        "Could not schedule the next attendance processing run.",
      );

      scheduleRetry();
    }
  };

  // Recover missed dates when the server starts.
  const succeeded = await runProcessing("startup_catch_up");

  if (succeeded) {
    await scheduleNextRun();
  } else {
    scheduleRetry();
  }

  logger.info("Attendance scheduler started.");

  return async () => {
    isStopped = true;

    if (timer) {
      clearTimeout(timer);
      timer = undefined;
    }

    if (activeProcessing) {
      await activeProcessing;
    }

    logger.info("Attendance scheduler stopped.");
  };
}
