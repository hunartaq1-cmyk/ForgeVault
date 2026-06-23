import { z } from "zod";

export const SERVICE_TYPES = [
  "web-development",
  "business-automation",
  "penetration-testing",
] as const;

export const BUDGET_RANGES = [
  "under-2k",
  "2k-5k",
  "5k-15k",
  "15k-plus",
  "not-sure",
] as const;

export const TIMELINES = ["asap", "1-3-months", "3-6-months", "flexible"] as const;

/**
 * Service request schema — used by both the client form (react-hook-form)
 * and the API route (server-side validation). Never trust the client alone.
 */
export const serviceRequestSchema = z.object({
  service: z.enum(SERVICE_TYPES, {
    message: "Please choose a service.",
  }),
  budget: z.enum(BUDGET_RANGES, {
    message: "Please pick a budget range.",
  }),
  timeline: z.enum(TIMELINES, {
    message: "Please pick a timeline.",
  }),
  company: z
    .string()
    .trim()
    .max(120, "Keep this under 120 characters.")
    .optional()
    .or(z.literal("")),
  projectName: z
    .string()
    .trim()
    .min(2, "Give your project a short name.")
    .max(120, "Keep this under 120 characters."),
  details: z
    .string()
    .trim()
    .min(20, "Tell us a little more — at least 20 characters.")
    .max(4000, "That's a lot — please keep it under 4000 characters."),
  // Honeypot: must be empty. Bots fill it in.
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ServiceRequestInput = z.infer<typeof serviceRequestSchema>;

export const SERVICE_LABELS: Record<(typeof SERVICE_TYPES)[number], string> = {
  "web-development": "Web Development",
  "business-automation": "Business Automation",
  "penetration-testing": "Penetration Testing",
};

export const BUDGET_LABELS: Record<(typeof BUDGET_RANGES)[number], string> = {
  "under-2k": "Under $2,000",
  "2k-5k": "$2,000 – $5,000",
  "5k-15k": "$5,000 – $15,000",
  "15k-plus": "$15,000+",
  "not-sure": "Not sure yet",
};

export const TIMELINE_LABELS: Record<(typeof TIMELINES)[number], string> = {
  asap: "As soon as possible",
  "1-3-months": "1 – 3 months",
  "3-6-months": "3 – 6 months",
  flexible: "Flexible",
};

export const STATUS_LABELS: Record<string, string> = {
  new: "New",
  reviewing: "Reviewing",
  scoping: "Scoping",
  in_progress: "In progress",
  completed: "Completed",
  declined: "Declined",
};
