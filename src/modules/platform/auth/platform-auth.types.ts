
import type { Request } from "express";

import type { PlatformRole } from "../users/platform-user.model.js";
import type { PlatformPermission } from "../permissions/platform-permissions.js";

export interface AuthenticatedPlatformUser {
  accountType: "platform";
  platformUserId: string;
  role: PlatformRole;
  permissions: PlatformPermission[];
}

export type PlatformAuthenticatedRequest = Request & {
  platformAuth?: AuthenticatedPlatformUser;
};

export interface PlatformAccessTokenPayload {
  accountType: "platform";
  role: PlatformRole;
  permissions: PlatformPermission[];
}
