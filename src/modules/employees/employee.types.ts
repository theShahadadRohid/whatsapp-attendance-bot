
export const EMPLOYMENT_TYPES = ["office", "remote"] as const;

export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export interface HomeLocation {
  latitude: number;
  longitude: number;
}

export interface CreateEmployeeInput {
  employeeCode: string;
  fullName: string;
  designation: string;
  officialEmail: string;
  phoneNumber: string;
  employmentType: EmploymentType;
  homeLocation?: HomeLocation;
  department?: string;
  password: string;
}

export interface UpdateEmployeeInput {
  fullName?: string;
  designation?: string;
  officialEmail?: string;
  phoneNumber?: string;
  employmentType?: EmploymentType;
  homeLocation?: HomeLocation;
  department?: string | null;
}

export interface EmployeeProfileUpdateInput {
  fullName?: string;
  nickname?: string | null;
  officialEmail?: string;
}
