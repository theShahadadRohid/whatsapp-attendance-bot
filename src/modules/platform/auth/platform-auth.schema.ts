
import { z } from "zod";

export const platformLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1)
    .max(128),
});

export type PlatformLoginInput = z.infer<
  typeof platformLoginSchema
>;
