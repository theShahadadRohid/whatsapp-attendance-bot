
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid organization ID.");

const timezoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine(
    (timezone) => {
      try {
        new Intl.DateTimeFormat("en-US", {
          timeZone: timezone,
        });
        return true;
      } catch {
        return false;
      }
    },
    { message: "Invalid timezone." },
  );

const currencySchema = z
  .string()
  .trim()
  .length(3)
  .transform((value) => value.toUpperCase())
  .refine((value) => /^[A-Z]{3}$/.test(value), {
    message: "Currency must be a valid 3-letter code.",
  });

const officeLocationSchema = z
  .object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  })
  .strict();

export const organizationSettingsIdSchema = z
  .object({
    organizationId: objectIdSchema,
  })
  .strict();

export const updateOrganizationSettingsSchema = z
  .object({
    timezone: timezoneSchema.optional(),
    currency: currencySchema.optional(),
    officeLocation: officeLocationSchema.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one setting must be provided.",
  });

export type UpdateOrganizationSettingsInput = z.infer<
  typeof updateOrganizationSettingsSchema
>;
