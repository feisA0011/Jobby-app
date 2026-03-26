import { z } from "zod";

export const WorkflowStepNameSchema = z.enum([
  "job_analysis",
  "cv_optimization",
  "cover_letter",
  "packaging",
]);

export const WorkflowStepStatusSchema = z.enum([
  "pending",
  "running",
  "completed",
  "failed",
  "skipped",
]);

export const WorkflowStepSchema = z.object({
  name: WorkflowStepNameSchema,
  status: WorkflowStepStatusSchema,
  input_hash: z.string().length(64).optional(),
  output: z.record(z.string(), z.unknown()).optional(),
  error: z.string().optional(),
  started_at: z.string().datetime().optional(),
  completed_at: z.string().datetime().optional(),
  retry_count: z.number().int().min(0).default(0),
});

export const WorkflowRunSchema = z.object({
  id: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  job_id: z.string(),
  master_cv_id: z.string(),
  status: z.enum(["pending", "running", "completed", "failed"]),
  current_step: WorkflowStepNameSchema.optional(),
  steps: z.record(WorkflowStepNameSchema, WorkflowStepSchema),
});

export const WorkflowEventSchema = z.object({
  workflow_run_id: z.string(),
  timestamp: z.string().datetime(),
  level: z.enum(["info", "warn", "error"]),
  step: WorkflowStepNameSchema.optional(),
  message: z.string(),
  data: z.record(z.string(), z.unknown()).optional(),
});

export type WorkflowStepName = z.infer<typeof WorkflowStepNameSchema>;
export type WorkflowStepStatus = z.infer<typeof WorkflowStepStatusSchema>;
export type WorkflowStep = z.infer<typeof WorkflowStepSchema>;
export type WorkflowRun = z.infer<typeof WorkflowRunSchema>;
export type WorkflowEvent = z.infer<typeof WorkflowEventSchema>;
