
import argon2 from "argon2";
import { EmployeeModel } from "./employee.model.js";
import type {
  CreateEmployeeInput,
  UpdateEmployeeInput,
} from "./employee.types.js";
import { AppError } from "../../common/errors/app-error.js";

function getDuplicateEmployeeError(error: unknown): AppError | null {
  if (
    typeof error !== "object" ||
    error === null ||
    !("code" in error) ||
    error.code !== 11000
  ) {
    return null;
  }

  const keyPattern =
    "keyPattern" in error &&
    typeof error.keyPattern === "object" &&
    error.keyPattern !== null
      ? error.keyPattern
      : {};

  const keyValue =
    "keyValue" in error &&
    typeof error.keyValue === "object" &&
    error.keyValue !== null
      ? error.keyValue
      : {};

  if ("employeeCode" in keyPattern || "employeeCode" in keyValue) {
    return new AppError(
      "An employee with this employee code already exists.",
      409,
      "EMPLOYEE_CODE_EXISTS",
    );
  }

  if ("phoneNumber" in keyPattern || "phoneNumber" in keyValue) {
    return new AppError(
      "An employee with this phone number already exists.",
      409,
      "EMPLOYEE_PHONE_EXISTS",
    );
  }

  if ("officialEmail" in keyPattern || "officialEmail" in keyValue) {
    return new AppError(
      "An employee with this official email already exists.",
      409,
      "EMPLOYEE_EMAIL_EXISTS",
    );
  }

  return null;
}

function handleDuplicateEmployeeError(error: unknown): never {
  const duplicateError = getDuplicateEmployeeError(error);

  if (duplicateError) {
    throw duplicateError;
  }

  throw error;
}

export async function createEmployee(input: CreateEmployeeInput) {
  try {
    if (input.employmentType === "remote" && !input.homeLocation) {
      throw new AppError(
        "Home location is required for remote employees.",
        400,
        "REMOTE_HOME_LOCATION_REQUIRED",
      );
    }

    if (input.employmentType === "office" && input.homeLocation) {
      throw new AppError(
        "Office employees must not have a home location.",
        400,
        "OFFICE_HOME_LOCATION_NOT_ALLOWED",
      );
    }

    const existingEmployee = await EmployeeModel.findOne({
      $or: [
        { employeeCode: input.employeeCode },
        { phoneNumber: input.phoneNumber },
        { officialEmail: input.officialEmail },
      ],
    }).lean();

    if (existingEmployee) {
      if (existingEmployee.employeeCode === input.employeeCode) {
        throw new AppError(
          "An employee with this employee code already exists.",
          409,
          "EMPLOYEE_CODE_EXISTS",
        );
      }

      if (existingEmployee.phoneNumber === input.phoneNumber) {
        throw new AppError(
          "An employee with this phone number already exists.",
          409,
          "EMPLOYEE_PHONE_EXISTS",
        );
      }

      throw new AppError(
        "An employee with this official email already exists.",
        409,
        "EMPLOYEE_EMAIL_EXISTS",
      );
    }

    const { password, ...employeeData } = input;

    const passwordHash = await argon2.hash(password);

    const employee = await EmployeeModel.create({
      ...employeeData,
      passwordHash,
    });

    const safeEmployee = employee.toObject();

    delete safeEmployee.passwordHash;

    return {
      ...safeEmployee,
      hasAccount: true,
    };
  } catch (error) {
    handleDuplicateEmployeeError(error);
  }
}

export async function getEmployeeById(id: string) {
  const employee = await EmployeeModel.findById(id)
    .select("+passwordHash")
    .lean();

  if (!employee) {
    throw new AppError("Employee not found.", 404, "EMPLOYEE_NOT_FOUND");
  }

  const { passwordHash, ...safeEmployee } = employee;

  return {
    ...safeEmployee,
    hasAccount: Boolean(passwordHash),
  };
}

export async function listEmployees(options?: {
  includeInactive?: boolean;
  limit?: number;
  skip?: number;
}) {
  const limit = Math.min(Math.max(options?.limit ?? 20, 1), 100);
  const skip = Math.max(options?.skip ?? 0, 0);

  const filter = options?.includeInactive ? {} : { isActive: true };

  const [employees, total] = await Promise.all([
    EmployeeModel.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    EmployeeModel.countDocuments(filter),
  ]);

  return {
    employees,
    pagination: {
      total,
      limit,
      skip,
      hasMore: skip + employees.length < total,
    },
  };
}

export async function updateEmployee(
  id: string,
  input: UpdateEmployeeInput,
) {
  try {
    const duplicateConditions = [];

    if (input.phoneNumber) {
      duplicateConditions.push({ phoneNumber: input.phoneNumber });
    }

    if (input.officialEmail) {
      duplicateConditions.push({ officialEmail: input.officialEmail });
    }

    if (duplicateConditions.length > 0) {
      const existingEmployee = await EmployeeModel.findOne({
        $or: duplicateConditions,
        _id: { $ne: id },
      }).lean();

      if (existingEmployee) {
        if (
          input.phoneNumber &&
          existingEmployee.phoneNumber === input.phoneNumber
        ) {
          throw new AppError(
            "An employee with this phone number already exists.",
            409,
            "EMPLOYEE_PHONE_EXISTS",
          );
        }

        throw new AppError(
          "An employee with this official email already exists.",
          409,
          "EMPLOYEE_EMAIL_EXISTS",
        );
      }
    }

    const employee = await EmployeeModel.findById(id);

    if (!employee) {
      throw new AppError(
        "Employee not found.",
        404,
        "EMPLOYEE_NOT_FOUND",
      );
    }

    const nextEmploymentType =
      input.employmentType ?? employee.employmentType;

    if (nextEmploymentType === "remote") {
      const isSwitchingToRemote =
        employee.employmentType !== "remote";

      if (isSwitchingToRemote && !input.homeLocation) {
        throw new AppError(
          "Home location is required when switching an employee to remote.",
          400,
          "REMOTE_HOME_LOCATION_REQUIRED",
        );
      }

      if (!input.homeLocation && !employee.homeLocation) {
        throw new AppError(
          "Home location is required for remote employees.",
          400,
          "REMOTE_HOME_LOCATION_REQUIRED",
        );
      }
    }

    if (nextEmploymentType === "office" && input.homeLocation) {
      throw new AppError(
        "Office employees must not have a home location.",
        400,
        "OFFICE_HOME_LOCATION_NOT_ALLOWED",
      );
    }

    employee.set({
      ...(input.fullName !== undefined && {
        fullName: input.fullName,
      }),

      ...(input.designation !== undefined && {
        designation: input.designation,
      }),

      ...(input.officialEmail !== undefined && {
        officialEmail: input.officialEmail,
      }),

      ...(input.phoneNumber !== undefined && {
        phoneNumber: input.phoneNumber,
      }),

      ...(input.employmentType !== undefined && {
        employmentType: input.employmentType,
      }),

      ...(input.department !== undefined && {
        department: input.department,
      }),

      ...(input.homeLocation !== undefined && {
        homeLocation: input.homeLocation,
      }),
    });

    if (nextEmploymentType === "office") {
      employee.set("homeLocation", undefined);
    }

    const updatedEmployee = await employee.save();

    const safeEmployee = updatedEmployee.toObject();

    delete safeEmployee.passwordHash;

    return safeEmployee;
  } catch (error) {
    handleDuplicateEmployeeError(error);
  }
}

export async function deactivateEmployee(id: string) {
  const employee = await EmployeeModel.findByIdAndUpdate(
    id,
    { $set: { isActive: false } },
    { new: true, runValidators: true },
  ).lean();

  if (!employee) {
    throw new AppError("Employee not found.", 404, "EMPLOYEE_NOT_FOUND");
  }

  return employee;
}

export async function createEmployeeAccount(
  id: string,
  password: string,
) {
  const employee = await EmployeeModel.findById(id).select("+passwordHash");

  if (!employee) {
    throw new AppError(
      "Employee not found.",
      404,
      "EMPLOYEE_NOT_FOUND",
    );
  }

  if (!employee.isActive) {
    throw new AppError(
      "Cannot create an account for an inactive employee.",
      400,
      "EMPLOYEE_INACTIVE",
    );
  }

  if (employee.passwordHash) {
    throw new AppError(
      "This employee already has a login account.",
      409,
      "EMPLOYEE_ACCOUNT_EXISTS",
    );
  }

  const passwordHash = await argon2.hash(password);

  // Atomic update prevents two simultaneous account creations.
  const result = await EmployeeModel.updateOne(
    {
      _id: id,
      passwordHash: { $exists: false },
    },
    {
      $set: { passwordHash },
    },
  );

  if (result.modifiedCount !== 1) {
    throw new AppError(
      "An employee login account already exists.",
      409,
      "EMPLOYEE_ACCOUNT_EXISTS",
    );
  }

  return getEmployeeById(id);
}
