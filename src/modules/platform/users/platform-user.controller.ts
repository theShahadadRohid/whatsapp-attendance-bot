
import type { RequestHandler } from "express";
import { z } from "zod";

import {
  changePlatformPassword,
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

import type { PlatformAuthenticatedRequest } from "../auth/platform-auth.types.js";

function getPlatformActor(req: Parameters<RequestHandler>[0]) {
  const authenticatedReq = req as PlatformAuthenticatedRequest;

  return authenticatedReq.platformAuth ?? null;
}

export const createPlatformUserController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const actor = getPlatformActor(req);

    if (!actor) {
      res.status(401).json({
        success: false,
        message: "Platform authentication required.",
      });
      return;
    }

    const platformUser = await createPlatformUser(req.body, actor);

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
    const actor = getPlatformActor(req);

    if (!actor) {
      res.status(401).json({
        success: false,
        message: "Platform authentication required.",
      });
      return;
    }

    const platformUser = await updatePlatformUser(
      id,
      actor,
      req.body,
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

export const setPlatformUserActiveStatusController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { id } = platformUserIdSchema.parse(req.params);
    const actor = getPlatformActor(req);

    if (!actor) {
      res.status(401).json({
        success: false,
        message: "Platform authentication required.",
      });
      return;
    }

    const body = z.object({
      isActive: z.boolean(),
    }).strict().parse(req.body);

    const platformUser = await setPlatformUserActiveStatus(
      id,
      actor,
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

export const changePlatformPasswordController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const actor = getPlatformActor(req);

    if (!actor) {
      res.status(401).json({
        success: false,
        message: "Platform authentication required.",
      });
      return;
    }

    const result = await changePlatformPassword(
      actor.platformUserId,
      req.body,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
