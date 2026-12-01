
export const PLATFORM_PERMISSIONS = [
  // Dashboard
  "platform.dashboard.view",

  // Platform users
  "platform.users.view",
  "platform.users.create",
  "platform.users.update",
  "platform.users.deactivate",

  // Organizations
  "platform.organizations.view",
  "platform.organizations.create",
  "platform.organizations.update",
  "platform.organizations.suspend",
  "platform.organizations.activate",

  // Subscriptions
  "platform.subscriptions.view",
  "platform.subscriptions.manage",

  // Audit logs
  "platform.audit_logs.view",

  // Platform settings
  "platform.settings.view",
  "platform.settings.manage",
] as const;

export type PlatformPermission =
  (typeof PLATFORM_PERMISSIONS)[number];

export const PLATFORM_ROLE_DEFAULT_PERMISSIONS = {
  platform_owner: PLATFORM_PERMISSIONS,

  platform_admin: [
    "platform.dashboard.view",
    "platform.users.view",
    "platform.users.create",
    "platform.users.update",
    "platform.organizations.view",
    "platform.organizations.create",
    "platform.organizations.update",
    "platform.organizations.suspend",
    "platform.organizations.activate",
    "platform.subscriptions.view",
    "platform.subscriptions.manage",
    "platform.audit_logs.view",
    "platform.settings.view",
  ],

  platform_support: [
    "platform.dashboard.view",
    "platform.organizations.view",
    "platform.subscriptions.view",
    "platform.audit_logs.view",
  ],
} as const satisfies Record<
  "platform_owner" | "platform_admin" | "platform_support",
  readonly PlatformPermission[]
>;
