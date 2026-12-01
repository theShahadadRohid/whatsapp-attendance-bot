import type { Request } from "express";

import type { AdminRole } from "./admin.model.js";
import type { OrganizationMemberRole } from "../organizations/members/organization-membership.model.js";

export interface AdminOrganizationContext {
  id: string;
  name: string;
  slug: string;
  role: OrganizationMemberRole;
  permissions: string[];
}

export interface AuthenticatedAdmin {
  accountType: "admin";
  adminId: string;
  role: AdminRole;
}

export interface AuthenticatedEmployee {
  accountType: "employee";
  employeeId: string;
  role: "employee";
}

export type AuthenticatedUser =
  | AuthenticatedAdmin
  | AuthenticatedEmployee;

export interface AuthenticatedOrganizationContext {
  organizationId: string;
  membershipId: string;
  role: OrganizationMemberRole;
  permissions: string[];
}

export type AuthenticatedRequest = Request & {
  auth?: AuthenticatedUser;
  organization?: AuthenticatedOrganizationContext;
};