
import mongoose from "mongoose";

import { env } from "../src/config/env.js";

import { AdminModel } from "../src/modules/auth/admin.model.js";
import { PlatformUserModel } from "../src/modules/platform/users/platform-user.model.js";
import { PLATFORM_PERMISSIONS } from "../src/modules/platform/permissions/platform-permissions.js";

async function migrateSuperAdminToPlatformOwner() {
  try {
    const mongoUri = env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error(
        "MONGODB_URI is required to migrate the platform owner.",
      );
    }

    await mongoose.connect(mongoUri);

    // Ensure the unique email and single-owner indexes exist.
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
    }).select("+passwordHash");

    // No legacy account means this may be a completed migration.
    if (legacySuperAdmins.length === 0) {
      if (!existingOwner) {
        throw new Error(
          "No legacy super_admin or platform_owner found.",
        );
      }

      if (!existingOwner.isActive) {
        throw new Error(
          "The existing platform owner is inactive. Resolve this manually.",
        );
      }

      console.log("Platform owner already exists. Migration is complete.");
      return;
    }

    const legacyAdmin = legacySuperAdmins[0];

    if (!legacyAdmin) {
      throw new Error("Legacy super_admin could not be loaded.");
    }

    // Never migrate an inactive legacy account unless a previous
    // migration already created its matching active platform owner.
    if (!legacyAdmin.isActive && !existingOwner) {
      throw new Error(
        "The legacy super_admin is inactive. Activate or resolve the account before migration.",
      );
    }

    // A different owner must never be overwritten.
    if (
      existingOwner &&
      existingOwner.id !== legacyAdmin.id
    ) {
      throw new Error(
        "A different platform_owner already exists. Migration cancelled.",
      );
    }

    // Check whether another platform account uses the legacy email.
    const existingPlatformUser = await PlatformUserModel.findOne({
      email: legacyAdmin.email,
    }).select("+passwordHash");

    if (
      existingPlatformUser &&
      existingPlatformUser.id !== legacyAdmin.id
    ) {
      throw new Error(
        "A platform user already uses the legacy admin email. Migration cancelled.",
      );
    }

    if (existingOwner) {
      // Verify identity before treating this as a completed/retried migration.
      const identityMatches =
        existingOwner.fullName === legacyAdmin.fullName &&
        existingOwner.email === legacyAdmin.email &&
        existingOwner.passwordHash === legacyAdmin.passwordHash;

      if (!identityMatches) {
        throw new Error(
          "The existing platform owner does not match the legacy super_admin. Migration cancelled.",
        );
      }

      if (!existingOwner.isActive) {
        throw new Error(
          "The matching platform owner is inactive. Migration cancelled.",
        );
      }

      // Ensure the owner has every platform permission.
      existingOwner.permissions = [...PLATFORM_PERMISSIONS];
      await existingOwner.save();

      console.log("Matching platform owner verified.");
    } else {
      // A new owner must originate from an active legacy account.
      if (!legacyAdmin.isActive) {
        throw new Error(
          "Cannot create an inactive platform owner.",
        );
      }

      await PlatformUserModel.create({
        _id: legacyAdmin._id,
        fullName: legacyAdmin.fullName,
        email: legacyAdmin.email,
        passwordHash: legacyAdmin.passwordHash,
        role: "platform_owner",
        permissions: [...PLATFORM_PERMISSIONS],
        isActive: true,
      });

      console.log("Platform owner created successfully.");
    }

    // Deactivate the legacy login only after verifying the owner.
    const deactivationResult = await AdminModel.updateOne(
      {
        _id: legacyAdmin._id,
        role: "super_admin",
        isActive: true,
      },
      {
        $set: {
          isActive: false,
        },
      },
    );

    if (deactivationResult.matchedCount === 0 && legacyAdmin.isActive) {
      throw new Error(
        "Platform owner exists, but the legacy account could not be deactivated. Rerun the migration after investigating.",
      );
    }

    console.log("Legacy super_admin account deactivated.");
    console.log("Platform owner ID:", legacyAdmin.id);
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
