import argon2 from "argon2";
import jwt from "jsonwebtoken";

import { AdminModel } from "./admin.model.js";
import type {
  LoginInput,
  EmployeeLoginInput,
  ChangeEmployeePasswordInput,
  ForgotEmployeePasswordInput,
} from "./auth.schema.js";

import type { AdminOrganizationContext } from "./auth.types.js";

import { AppError } from "../../common/errors/app-error.js";
import { ERROR_CODES } from "../../common/errors/error-codes.js";
import { ERROR_MESSAGES } from "../../common/errors/error-messages.js";
import { HTTP_STATUS } from "../../common/errors/error-status.js";

import { env } from "../../config/env.js";

import { APP_NAME } from "../../constants/app.constants.js";
import { AUTH_TOKEN } from "../../constants/auth.constants.js";
import { RESPONSE_MESSAGES } from "../../constants/response.constants.js";

import { EmployeeModel } from "../employees/employee.model.js";
import { PasswordResetRequestModel } from "./password-reset-request.model.js";

import { OrganizationMembershipModel } from "../organizations/members/organization-membership.model.js";
import { PlatformOrganizationModel } from "../platform/organizations/platform-organization.model.js";

export async function getAdminOrganizations(
  adminId: string,
): Promise<AdminOrganizationContext[]> {
  const memberships = await OrganizationMembershipModel.find({
    memberType: "admin",
    memberId: adminId,
    status: "active",
  })
    .select("organizationId role permissions")
    .lean();

  if (memberships.length === 0) {
    return [];
  }

  const organizations = await PlatformOrganizationModel.find({
    _id: {
      $in: memberships.map((membership) => membership.organizationId),
    },
    status: "active",
  })
    .select("_id name slug")
    .lean();

  const membershipByOrganizationId = new Map(
    memberships.map((membership) => [
      membership.organizationId.toString(),
      membership,
    ]),
  );

  return organizations.flatMap((organization) => {
    const organizationId = organization._id.toString();
    const membership = membershipByOrganizationId.get(organizationId);

    if (!membership) {
      return [];
    }

    return [
      {
        id: organizationId,
        name: organization.name,
        slug: organization.slug,
        role: membership.role,
        permissions: membership.permissions ?? [],
      },
    ];
  });
}

export async function loginAdmin(input: LoginInput) {
  const admin = await AdminModel.findOne({
    email: input.email,
    role: "manager",
  }).select("+passwordHash");

  if (!admin || !admin.isActive) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  const passwordMatches = await argon2.verify(
    admin.passwordHash,
    input.password,
  );

  if (!passwordMatches) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  const organizations = await getAdminOrganizations(admin.id);

  const activeOrganizationId =
  organizations.length === 1 ? organizations.at(0)?.id ?? null : null;

  const accessToken = jwt.sign(
    {
      accountType: "admin",
      role: admin.role,
    },
    env.JWT_SECRET,
    {
      subject: admin.id,
      issuer: APP_NAME,
      audience: APP_NAME,
      expiresIn: AUTH_TOKEN.ACCESS_TOKEN_EXPIRES_IN,
    },
  );

  return {
    accessToken,
    tokenType: AUTH_TOKEN.TYPE,
    expiresIn: AUTH_TOKEN.ACCESS_TOKEN_EXPIRES_IN_SECONDS,
    admin: {
      id: admin.id,
      fullName: admin.fullName,
      email: admin.email,
      role: admin.role,
    },
    organizations,
    activeOrganizationId,
  };
}

export async function loginEmployee(input: EmployeeLoginInput) {
  const employee = await EmployeeModel.findOne({
    phoneNumber: input.phoneNumber,
  }).select("+passwordHash");

  if (!employee || !employee.isActive || !employee.passwordHash) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  const passwordMatches = await argon2.verify(
    employee.passwordHash,
    input.password,
  );

  if (!passwordMatches) {
    throw new AppError(
      ERROR_MESSAGES.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  const accessToken = jwt.sign(
    {
      accountType: "employee",
      role: "employee",
      tokenVersion: employee.tokenVersion ?? 0,
    },
    env.JWT_SECRET,
    {
      subject: employee.id,
      issuer: APP_NAME,
      audience: APP_NAME,
      expiresIn: AUTH_TOKEN.ACCESS_TOKEN_EXPIRES_IN,
    },
  );

  return {
    accessToken,
    tokenType: AUTH_TOKEN.TYPE,
    expiresIn: AUTH_TOKEN.ACCESS_TOKEN_EXPIRES_IN_SECONDS,
    employee: {
      id: employee.id,
      employeeCode: employee.employeeCode,
      fullName: employee.fullName,
      designation: employee.designation,
      phoneNumber: employee.phoneNumber,
      officialEmail: employee.officialEmail,
      employmentType: employee.employmentType,
      ...(employee.employmentType === "remote" && employee.homeLocation
        ? {
            homeLocation: {
              latitude: employee.homeLocation.latitude,
              longitude: employee.homeLocation.longitude,
            },
          }
        : {}),
      mustChangePassword: employee.mustChangePassword,
    },
  };
}

export async function changeEmployeePassword(
  employeeId: string,
  input: ChangeEmployeePasswordInput,
) {
  const employee = await EmployeeModel.findById(employeeId).select(
    "+passwordHash",
  );

  if (!employee || !employee.isActive || !employee.passwordHash) {
    throw new AppError(
      ERROR_MESSAGES.EMPLOYEE_NOT_FOUND,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.EMPLOYEE_NOT_FOUND,
    );
  }

  const currentPasswordMatches = await argon2.verify(
    employee.passwordHash,
    input.currentPassword,
  );

  if (!currentPasswordMatches) {
    throw new AppError(
      ERROR_MESSAGES.INCORRECT_CURRENT_PASSWORD,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INCORRECT_CURRENT_PASSWORD,
    );
  }

  const passwordUnchanged = await argon2.verify(
    employee.passwordHash,
    input.newPassword,
  );

  if (passwordUnchanged) {
    throw new AppError(
      ERROR_MESSAGES.PASSWORD_UNCHANGED,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.PASSWORD_UNCHANGED,
    );
  }

  const passwordHash = await argon2.hash(input.newPassword);

  const result = await EmployeeModel.updateOne(
    {
      _id: employeeId,
      passwordHash: employee.passwordHash,
    },
    {
      $set: {
        passwordHash,
        mustChangePassword: false,
      },
      $inc: {
        tokenVersion: 1,
      },
    },
  );

  if (result.modifiedCount !== 1) {
    throw new AppError(
      ERROR_MESSAGES.PASSWORD_UPDATE_CONFLICT,
      HTTP_STATUS.CONFLICT,
      ERROR_CODES.PASSWORD_UPDATE_CONFLICT,
    );
  }

  return {
    message: RESPONSE_MESSAGES.PASSWORD_CHANGED,
  };
}

export async function requestEmployeePasswordReset(
  input: ForgotEmployeePasswordInput,
) {
  const genericResponse = {
    message: RESPONSE_MESSAGES.PASSWORD_RESET_REQUEST_SUBMITTED,
  };

  const employee = await EmployeeModel.findOne({
    phoneNumber: input.phoneNumber,
    isActive: true,
  }).select("+passwordHash");

  if (!employee || !employee.passwordHash) {
    return genericResponse;
  }

  const existingRequest = await PasswordResetRequestModel.findOne({
    employeeId: employee._id,
  });

  if (
    existingRequest?.status === "pending" ||
    existingRequest?.status === "processing"
  ) {
    return genericResponse;
  }

  if (existingRequest?.status === "resolved") {
    await PasswordResetRequestModel.updateOne(
      {
        _id: existingRequest._id,
        status: "resolved",
      },
      {
        $set: {
          status: "pending",
          requestedAt: new Date(),
        },
        $unset: {
          processingAt: 1,
          resolvedAt: 1,
          resolvedBy: 1,
        },
      },
    );

    return genericResponse;
  }

  try {
    await PasswordResetRequestModel.create({
      employeeId: employee._id,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return genericResponse;
    }

    throw error;
  }

  return genericResponse;
}

export async function listPasswordResetRequests() {
  return PasswordResetRequestModel.find({
    status: "pending",
  })
    .populate(
      "employeeId",
      "employeeCode fullName designation officialEmail phoneNumber",
    )
    .sort({ requestedAt: 1 })
    .lean();
}

export async function adminResetEmployeePassword(
  requestId: string,
  adminId: string,
  temporaryPassword: string,
) {
  const request = await PasswordResetRequestModel.findOneAndUpdate(
    {
      _id: requestId,
      status: "pending",
    },
    {
      $set: {
        status: "processing",
        processingAt: new Date(),
      },
      $unset: {
        resolvedAt: 1,
        resolvedBy: 1,
      },
    },
    {
      new: true,
    },
  );

  if (!request) {
    throw new AppError(
      ERROR_MESSAGES.RESET_REQUEST_NOT_FOUND,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.RESET_REQUEST_NOT_FOUND,
    );
  }

  let employeePasswordUpdated = false;

  try {
    const passwordHash = await argon2.hash(temporaryPassword);

    const employee = await EmployeeModel.findOneAndUpdate(
      {
        _id: request.employeeId,
        isActive: true,
        passwordHash: { $exists: true },
      },
      {
        $set: {
          passwordHash,
          mustChangePassword: true,
        },
        $inc: {
          tokenVersion: 1,
        },
      },
      {
        new: true,
      },
    );

    if (!employee) {
      throw new AppError(
        ERROR_MESSAGES.EMPLOYEE_NOT_FOUND,
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.EMPLOYEE_NOT_FOUND,
      );
    }

    employeePasswordUpdated = true;

    const resolvedRequest = await PasswordResetRequestModel.updateOne(
      {
        _id: request._id,
        status: "processing",
      },
      {
        $set: {
          status: "resolved",
          resolvedAt: new Date(),
          resolvedBy: adminId,
        },
        $unset: {
          processingAt: 1,
        },
      },
    );

    if (resolvedRequest.modifiedCount !== 1) {
      throw new AppError(
        ERROR_MESSAGES.RESET_REQUEST_FINALIZATION_FAILED,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.RESET_REQUEST_FINALIZATION_FAILED,
      );
    }

    return {
      message: RESPONSE_MESSAGES.TEMPORARY_PASSWORD_CREATED,
    };
  } catch (error) {
    if (!employeePasswordUpdated) {
      await PasswordResetRequestModel.updateOne(
        {
          _id: request._id,
          status: "processing",
        },
        {
          $set: {
            status: "pending",
          },
          $unset: {
            processingAt: 1,
          },
        },
      );
    }

    throw error;
  }
}