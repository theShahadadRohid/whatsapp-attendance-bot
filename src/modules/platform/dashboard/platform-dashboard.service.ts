
import { PlatformOrganizationModel } from "../organizations/platform-organization.model.js";
import { PlatformUserModel } from "../users/platform-user.model.js";
import { OrganizationMembershipModel } from "../../organizations/members/organization-membership.model.js";

export async function getPlatformDashboard() {
  const [
    totalOrganizations,
    activeOrganizations,
    suspendedOrganizations,
    cancelledOrganizations,
    totalPlatformUsers,
    platformOwners,
    platformAdmins,
    platformSupport,
    totalOrganizationAdmins,
    totalEmployees,
    activeMembers,
    inactiveMembers,
    recentOrganizations,
  ] = await Promise.all([
    PlatformOrganizationModel.countDocuments(),
    PlatformOrganizationModel.countDocuments({ status: "active" }),
    PlatformOrganizationModel.countDocuments({ status: "suspended" }),
    PlatformOrganizationModel.countDocuments({ status: "cancelled" }),

    PlatformUserModel.countDocuments(),
    PlatformUserModel.countDocuments({ role: "platform_owner" }),
    PlatformUserModel.countDocuments({ role: "platform_admin" }),
    PlatformUserModel.countDocuments({ role: "platform_support" }),

    OrganizationMembershipModel.countDocuments({ memberType: "admin" }),
    OrganizationMembershipModel.countDocuments({ memberType: "employee" }),
    OrganizationMembershipModel.countDocuments({ status: "active" }),
    OrganizationMembershipModel.countDocuments({ status: "inactive" }),

    PlatformOrganizationModel.find()
      .select("name slug status createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .limit(5)
      .lean(),
  ]);

  return {
    organizations: {
      total: totalOrganizations,
      active: activeOrganizations,
      suspended: suspendedOrganizations,
      cancelled: cancelledOrganizations,
    },
    platformUsers: {
      total: totalPlatformUsers,
      owners: platformOwners,
      admins: platformAdmins,
      support: platformSupport,
    },
    organizationMembers: {
      total: totalOrganizationAdmins + totalEmployees,
      admins: totalOrganizationAdmins,
      employees: totalEmployees,
      active: activeMembers,
      inactive: inactiveMembers,
    },
    recentOrganizations,
  };
}
