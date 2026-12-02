
import type { Request, Response, NextFunction } from "express";

import { AppError } from "../../common/errors/app-error.js";
import { APP_TIME_ZONE } from "../../constants/app.constants.js";
import { PlatformOrganizationModel } from "../platform/organizations/platform-organization.model.js";
import type { AuthenticatedRequest } from "../auth/auth.types.js";

import {
  getCompanySchedule,
  updateCompanySchedule,
  createHoliday,
  listHolidays,
  getHolidayById,
  updateHoliday,
  deleteHoliday,
} from "./schedule.service.js";

function getOrganizationContext(req: Request) {
  const authenticatedRequest = req as AuthenticatedRequest;
  const organization = authenticatedRequest.organization;

  if (!organization) {
    throw new AppError(
      "Organization access has not been verified.",
      403,
      "ORGANIZATION_ACCESS_DENIED",
    );
  }

  return {
    organizationId: organization.organizationId,
    adminId:
      authenticatedRequest.auth?.accountType === "admin"
        ? authenticatedRequest.auth.adminId
        : undefined,
  };
}

async function getScheduleResponse(
  organizationId: string,
  schedule: Awaited<ReturnType<typeof getCompanySchedule>>,
) {
  const organization = await PlatformOrganizationModel.findById(
    organizationId,
  )
    .select("settings.timezone")
    .lean()
    .exec();

  if (!organization) {
    throw new AppError(
      "Organization not found.",
      404,
      "ORGANIZATION_NOT_FOUND",
    );
  }

  return {
    ...schedule.toObject(),
    timeZone: organization.settings?.timezone || APP_TIME_ZONE,
  };
}

// --------------------------------------------------
// ORGANIZATION SCHEDULE
// --------------------------------------------------

export async function getScheduleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { organizationId } = getOrganizationContext(req);

    const schedule = await getCompanySchedule(organizationId);
    const scheduleData = await getScheduleResponse(
      organizationId,
      schedule,
    );

    res.status(200).json({
      message: "Organization schedule retrieved successfully.",
      data: { schedule: scheduleData },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateScheduleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { organizationId } = getOrganizationContext(req);

    const schedule = await updateCompanySchedule(
      organizationId,
      req.body,
    );

    const scheduleData = await getScheduleResponse(
      organizationId,
      schedule,
    );

    res.status(200).json({
      message: "Organization schedule updated successfully.",
      data: { schedule: scheduleData },
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// ORGANIZATION HOLIDAYS
// --------------------------------------------------

export async function createHolidayHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { organizationId, adminId } =
      getOrganizationContext(req);

    const holiday = await createHoliday(
      organizationId,
      req.body,
      adminId,
    );

    res.status(201).json({
      message: "Organization holiday created successfully.",
      data: { holiday },
    });
  } catch (error) {
    next(error);
  }
}

export async function listHolidaysHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { organizationId } = getOrganizationContext(req);

    const holidays = await listHolidays(organizationId);

    res.status(200).json({
      message: "Organization holidays retrieved successfully.",
      data: { holidays },
    });
  } catch (error) {
    next(error);
  }
}

export async function getHolidayHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { organizationId } = getOrganizationContext(req);

    const holiday = await getHolidayById(
      organizationId,
      String(req.params.id),
    );

    res.status(200).json({
      message: "Organization holiday retrieved successfully.",
      data: { holiday },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateHolidayHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { organizationId } = getOrganizationContext(req);

    const holiday = await updateHoliday(
      organizationId,
      String(req.params.id),
      req.body,
    );

    res.status(200).json({
      message: "Organization holiday updated successfully.",
      data: { holiday },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteHolidayHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { organizationId } = getOrganizationContext(req);

    await deleteHoliday(
      organizationId,
      String(req.params.id),
    );

    res.status(200).json({
      message: "Organization holiday deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
