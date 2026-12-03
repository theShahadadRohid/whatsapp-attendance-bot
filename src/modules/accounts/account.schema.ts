
import { z } from "zod";

export const updateAccountProfileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(100, "Name cannot exceed 100 characters.")
      .optional(),

    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254, "Email cannot exceed 254 characters.")
      .transform((value) => value.toLowerCase())
      .optional(),
  })
  .strict()
  .refine(
    (data) => data.fullName !== undefined || data.email !== undefined,
    {
      message: "Provide at least one field to update.",
    },
  );

export type UpdateAccountProfileInput = z.infer<
  typeof updateAccountProfileSchema
>;
