import { z } from "zod";

export const updateAccountProfileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must contain at least 2 characters.")
      .max(100, "Full name cannot exceed 100 characters.")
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
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one profile field must be provided.",
  });

export type UpdateAccountProfileInput = z.infer<
  typeof updateAccountProfileSchema
>;