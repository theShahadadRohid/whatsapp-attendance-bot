
import type { RequestHandler } from "express";

import { getPlatformDashboard } from "./platform-dashboard.service.js";

export const getPlatformDashboardController: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const dashboard = await getPlatformDashboard();

    res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
};
