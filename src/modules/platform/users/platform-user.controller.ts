
import type { RequestHandler } from "express";
import { z } from "zod";

import {
  createPlatformUser,
  getPlatformUserById,
  listPlatformUsers,
  setPlatformUserActiveStatus,
  updatePlatformUser,
} from "./platform-user.service.js";

import {
  listPlatformUsersSchema,
  platformUserIdSchema,
} from "./platform-user.schema.js";

export const createPlatformUserController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const platformUser = await createPlatformUser(req.body);

    res.status(201).json({
      success: true,
      data: platformUser,
    });
  } catch (error) {
    next(error);
  }
};

export const listPlatformUsersController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const query = listPlatformUsersSchema.parse(req.query);
    const result = await listPlatformUsers(query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlatformUserController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { id } = platformUserIdSchema.parse(req.params);
    const platformUser = await getPlatformUserById(id);

    if (!platformUser) {
      res.status(404).json({
        success: false,
        message: "Platform user not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: platformUser,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePlatformUserController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { id } = platformUserIdSchema.parse(req.params);
    const platformUser = await updatePlatformUser(id, req.body);

    if (!platformUser) {
      res.status(404).json({
        success: false,
        message: "Platform user not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: platformUser,
    });
  } catch (error) {
    next(error);
  }
};

export const setPlatformUserActiveStatusController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { id } = platformUserIdSchema.parse(req.params);

    const body = z.object({
      isActive: z.boolean(),
    }).strict().parse(req.body);

    const platformUser = await setPlatformUserActiveStatus(
      id,
      body.isActive,
    );

    if (!platformUser) {
      res.status(404).json({
        success: false,
        message: "Platform user not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: platformUser,
    });
  } catch (error) {
    next(error);
  }
};
