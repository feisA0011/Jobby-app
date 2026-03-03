import { z } from "zod";

export const CVVersionSchema = z.object({
  id: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  version: z.number().int().min(1),
  master_cv_id: z.string(),
  job_id: z.string(),
  workflow_run_id: z.string(),
  input_hash: z.string().length(64),
  // Tailored CV content — must not add experience not in master CV
  tailored_summary: z.string(),
  highlighted_skills: z.array(z.string()),
  reordered_experience_ids: z.array(z.string()),
  tailored_highlights: z.record(z.string(), z.array(z.string())),
  optimization_notes: z.string(),
});

export const CoverLetterSchema = z.object({
  id: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  version: z.number().int().min(1),
  job_id: z.string(),
  workflow_run_id: z.string(),
  input_hash: z.string().length(64),
  content: z.string().min(1),
  tone: z.enum(["professional", "conversational", "enthusiastic"]),
  word_count: z.number().int(),
  human_approved: z.boolean().default(false),
});

export const ApplicationPackSchema = z.object({
  id: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  version: z.number().int().min(1),
  job_id: z.string(),
  workflow_run_id: z.string(),
  cv_version_id: z.string(),
  cover_letter_id: z.string(),
  email_draft: z.string(),
  email_subject: z.string(),
  pdf_path: z.string().optional(),
  human_approved: z.boolean().default(false),
});

export const ApplicationStatusSchema = z.enum([
  "draft",
  "ready",
  "submitted",
  "interviewing",
  "offered",
  "rejected",
  "withdrawn",
]);

export const ApplicationSchema = z.object({
  id: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  version: z.number().int().min(1),
  job_id: z.string(),
  application_pack_id: z.string(),
  status: ApplicationStatusSchema,
  submitted_at: z.string().datetime().optional(),
  notes: z.string().default(""),
  next_action: z.string().optional(),
  next_action_date: z.string().optional(),
});

export type CVVersion = z.infer<typeof CVVersionSchema>;
export type CoverLetter = z.infer<typeof CoverLetterSchema>;
export type ApplicationPack = z.infer<typeof ApplicationPackSchema>;
export type Application = z.infer<typeof ApplicationSchema>;
export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>;
