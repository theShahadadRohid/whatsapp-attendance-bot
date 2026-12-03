import type { AdminRole } from "../auth/admin.model.js";

export interface AccountProfile {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
