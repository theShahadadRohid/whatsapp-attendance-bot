
import mongoose from "mongoose";

import { env } from "../src/config/env.js";

import { AdminModel } from "../src/modules/auth/admin.model.js";
import { PlatformUserModel } from "../src/modules/platform/users/platform-user.model.js";
import { PLATFORM_PERMISSIONS } from "../src/modules/platform/permissions/platform-permissions.js";

async function migrateSuperAdminToPlatformOwner() {
  try {
    const mongoUri = env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is required to migrate the platform owner.");
}

await mongoose.connect(mongoUri);

    // Ensure the platform indexes exist before migration.
    await PlatformUserModel.init();

    const legacySuperAdmins = await AdminModel.find({
      role: "super_admin",
    }).select("+passwordHash");

    if (legacySuperAdmins.length > 1) {
      throw new Error(
        "Multiple super_admin accounts found. Resolve them manually before migration.",
      );
    }

    const existingOwner = await PlatformUserModel.findOne({
      role: "platform_owner",
    });

    if (legacySuperAdmins.length === 0) {
      if (existingOwner) {
        console.log("Platform owner already exists. Migration is complete.");
        return;
      }

      throw new Error(
        "No legacy super_admin or platform_owner found.",
      );
    }

    const legacyAdmin = legacySuperAdmins[0];

    if (!legacyAdmin) {
      throw new Error("Legacy super_admin could not be loaded.");
    }

    if (
      existingOwner &&
      existingOwner.id !== legacyAdmin.id
    ) {
      throw new Error(
        "A different platform_owner already exists. Migration cancelled.",
      );
    }

    const existingPlatformUser = await PlatformUserModel.findOne({
      email: legacyAdmin.email,
    });

    if (
      existingPlatformUser &&
      existingPlatformUser.id !== legacyAdmin.id
    ) {
      throw new Error(
        "A platform user already uses the legacy admin email. Migration cancelled.",
      );
    }

    if (!existingOwner) {
      await PlatformUserModel.create({
        _id: legacyAdmin._id,
        fullName: legacyAdmin.fullName,
        email: legacyAdmin.email,
        passwordHash: legacyAdmin.passwordHash,
        role: "platform_owner",
        permissions: [...PLATFORM_PERMISSIONS],
        isActive: legacyAdmin.isActive,
      });

      console.log("Platform owner created successfully.");
    } else {
      console.log("Matching platform owner already exists.");
    }

    // Disable the old super_admin login only after confirming
    // that the platform owner record exists.
    await AdminModel.updateOne(
      {
        _id: legacyAdmin._id,
        role: "super_admin",
      },
      {
        $set: {
          isActive: false,
        },
      },
    );

    console.log("Legacy super_admin account deactivated.");
    console.log("Platform owner ID:", legacyAdmin.id);
    console.log("Platform owner email:", legacyAdmin.email);
    console.log("Migration completed successfully.");
  } catch (error) {
    console.error(
      "Platform owner migration failed:",
      error instanceof Error ? error.message : error,
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

void migrateSuperAdminToPlatformOwner();
