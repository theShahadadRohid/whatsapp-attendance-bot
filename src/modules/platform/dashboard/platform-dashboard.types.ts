
export type OrganizationStatus = "active" | "suspended" | "cancelled";

export interface PlatformDashboardOrganization {
  _id: string;
  name: string;
  slug: string;
  status: OrganizationStatus;
  createdAt: string;
}

export interface PlatformDashboardData {
  organizations: {
    total: number;
    active: number;
    suspended: number;
    cancelled: number;
  };

  platformUsers: {
    total: number;
    owners: number;
    admins: number;
    support: number;
  };

  organizationMembers: {
    total: number;
    admins: number;
    employees: number;
    active: number;
    inactive: number;
  };

  recentOrganizations: PlatformDashboardOrganization[];
}
