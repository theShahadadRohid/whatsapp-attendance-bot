
import type { RequestHandler } from "express";

import {
  createPlatformOrganizationSchema,
  listPlatformOrganizationsSchema,
  organizationIdSchema,
  updateOrganizationStatusSchema,
  updatePlatformOrganizationSchema,
} from "./platform-organization.schema.js";

import {
  createPlatformOrganization,
  getPlatformOrganizationById,
  listPlatformOrganizations,
  updatePlatformOrganization,
  updatePlatformOrganizationStatus,
} from "./platform-organization.service.js";

export const createPlatformOrganizationController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const input = createPlatformOrganizationSchema.parse(req.body);
    const organization = await createPlatformOrganization(input);

    res.status(201).json({
      success: true,
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

export const listPlatformOrganizationsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const input = listPlatformOrganizationsSchema.parse(req.query);
    const result = await listPlatformOrganizations(input);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlatformOrganizationController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { id } = organizationIdSchema.parse(req.params);
    const organization = await getPlatformOrganizationById(id);

    if (!organization) {
      res.status(404).json({
        success: false,
        message: "Organization not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePlatformOrganizationController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { id } = organizationIdSchema.parse(req.params);
    const input = updatePlatformOrganizationSchema.parse(req.body);

    const organization = await updatePlatformOrganization(id, input);

    if (!organization) {
      res.status(404).json({
        success: false,
        message: "Organization not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePlatformOrganizationStatusController: RequestHandler =
  async (req, res, next) => {
    try {
      const { id } = organizationIdSchema.parse(req.params);
      const input = updateOrganizationStatusSchema.parse(req.body);

      const organization = await updatePlatformOrganizationStatus(id, input);

      if (!organization) {
        res.status(404).json({
          success: false,
          message: "Organization not found.",
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: organization,
      });
    } catch (error) {
      next(error);
    }
  };
