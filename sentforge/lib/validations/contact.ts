import { z } from "zod";

/** Contact form schema — validated on both client and server. */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(120, "Keep this under 120 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email.")
    .email("Please enter a valid email like name@company.com."),
  message: z
    .string()
    .trim()
    .min(10, "Please add a little more detail.")
    .max(4000, "Please keep it under 4000 characters."),
  // Honeypot field — bots fill it, humans never see it.
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof contactSchema>;
