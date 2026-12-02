
import type { OrganizationMemberRole } from "../modules/organizations/members/organization-membership.model.js";

export const ORGANIZATION_PERMISSIONS = [
  "organization.dashboard.view",

  "organization.members.view",
  "organization.members.manage",

  "employees.view",
  "employees.create",
  "employees.update",
  "employees.deactivate",

  "attendance.view",
  "attendance.manage",
  "attendance.review",
  "attendance.correct",

  "schedules.view",
  "schedules.manage",

  "departments.view",
  "departments.manage",

  "organization.settings.view",
  "organization.settings.manage",

  "reports.view",
  "reports.export",
] as const;

export type OrganizationPermission =
  (typeof ORGANIZATION_PERMISSIONS)[number];

export const ORGANIZATION_ROLE_DEFAULT_PERMISSIONS = {
  owner: ORGANIZATION_PERMISSIONS,
  admin: ORGANIZATION_PERMISSIONS,
  moderator: [],
  employee: [],
} as const satisfies Record<
  OrganizationMemberRole,
  readonly OrganizationPermission[]
>;

export function hasOrganizationPermission(
  role: OrganizationMemberRole,
  permissions: readonly string[] | undefined,
  requiredPermission: OrganizationPermission,
): boolean {
  if (role === "owner" || role === "admin") {
    return true;
  }

  if (role === "moderator") {
    return permissions?.includes(requiredPermission) ?? false;
  }

  return false;
}
