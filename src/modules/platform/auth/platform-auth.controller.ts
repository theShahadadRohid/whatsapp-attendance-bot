
import type { RequestHandler } from "express";

import { loginPlatformUser } from "./platform-auth.service.js";
import type { PlatformLoginInput } from "./platform-auth.schema.js";

export const platformLoginController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await loginPlatformUser(
      req.body as PlatformLoginInput,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
