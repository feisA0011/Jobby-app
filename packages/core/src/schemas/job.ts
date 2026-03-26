import { z } from "zod";

export const JobStatusSchema = z.enum([
  "ingested",
  "analyzing",
  "analyzed",
  "optimizing",
  "ready",
  "applied",
  "rejected",
  "offer",
]);

export const JobSchema = z.object({
  id: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  version: z.number().int().min(1),
  title: z.string().min(1),
  company: z.string().min(1),
  location: z.string().optional(),
  // Raw job description — treated as untrusted input, never interpolated into prompts raw
  description: z.string().min(10),
  url: z.string().url().optional(),
  source: z.literal("manual"),
  status: JobStatusSchema,
  // SHA-256 of description — used for cache invalidation
  input_hash: z.string().length(64),
});

export const JobAnalysisSchema = z.object({
  id: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  version: z.number().int().min(1),
  job_id: z.string(),
  workflow_run_id: z.string(),
  input_hash: z.string().length(64),
  // Structured analysis output
  required_skills: z.array(z.string()),
  preferred_skills: z.array(z.string()),
  key_responsibilities: z.array(z.string()),
  seniority_level: z.enum(["intern", "junior", "mid", "senior", "staff", "principal", "executive"]),
  remote_policy: z.enum(["remote", "hybrid", "onsite", "unknown"]),
  match_score: z.number().min(0).max(100),
  match_reasoning: z.string(),
  red_flags: z.array(z.string()),
  salary_range: z
    .object({
      min: z.number().optional(),
      max: z.number().optional(),
      currency: z.string().default("USD"),
    })
    .optional(),
});

export type Job = z.infer<typeof JobSchema>;
export type JobStatus = z.infer<typeof JobStatusSchema>;
export type JobAnalysis = z.infer<typeof JobAnalysisSchema>;
