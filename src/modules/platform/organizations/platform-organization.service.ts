
import { PlatformOrganizationModel } from "./platform-organization.model.js";

import type {
  CreatePlatformOrganizationInput,
  ListPlatformOrganizationsInput,
  UpdatePlatformOrganizationInput,
  UpdateOrganizationStatusInput,
} from "./platform-organization.schema.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function createPlatformOrganization(
  input: CreatePlatformOrganizationInput,
) {
  const settings = {
    timezone: input.settings?.timezone ?? "Asia/Dhaka",
    currency: input.settings?.currency ?? "BDT",
    officeRadiusMeters: input.settings?.officeRadiusMeters ?? 40,
    ...(input.settings?.officeLocation
      ? { officeLocation: input.settings.officeLocation }
      : {}),
  };

  const organization = new PlatformOrganizationModel({
    name: input.name,
    slug: input.slug,
    ownerId: input.ownerId,
    subscriptionId: input.subscriptionId ?? null,
    settings,
  });

  await organization.save();

  return organization.toObject();
}

export async function listPlatformOrganizations(
  input: ListPlatformOrganizationsInput,
) {
  const { page, limit, search, status } = input;

  const filter: Record<string, unknown> = {};

  if (status) {
    filter.status = status;
  }

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    filter.$or = [
      { name: searchRegex },
      { slug: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [organizations, total] = await Promise.all([
    PlatformOrganizationModel.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    PlatformOrganizationModel.countDocuments(filter),
  ]);

  return {
    organizations,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getPlatformOrganizationById(id: string) {
  return PlatformOrganizationModel.findById(id).lean();
}

export async function updatePlatformOrganization(
  id: string,
  input: UpdatePlatformOrganizationInput,
) {
  const update: Record<string, unknown> = {};

  if (input.name !== undefined) {
    update.name = input.name;
  }

  if (input.slug !== undefined) {
    update.slug = input.slug;
  }

  if (input.settings) {
    for (const [key, value] of Object.entries(input.settings)) {
      if (value !== undefined) {
        update[`settings.${key}`] = value;
      }
    }
  }

  return PlatformOrganizationModel.findByIdAndUpdate(
    id,
    { $set: update },
    {
      new: true,
      runValidators: true,
    },
  ).lean();
}

export async function updatePlatformOrganizationStatus(
  id: string,
  input: UpdateOrganizationStatusInput,
) {
  return PlatformOrganizationModel.findByIdAndUpdate(
    id,
    {
      $set: {
        status: input.status,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();
}
