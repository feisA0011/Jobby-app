import { describe, it, expect } from "vitest";
import { JobSchema, JobAnalysisSchema } from "./job.js";

const validJob = {
  id: "job-001",
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  version: 1,
  title: "Senior TypeScript Engineer",
  company: "TechCorp",
  location: "Remote",
  description: "We are looking for an experienced TypeScript engineer to join our team.",
  source: "manual" as const,
  status: "ingested" as const,
  input_hash: "a".repeat(64), // valid 64-char SHA-256 hex
};

describe("JobSchema", () => {
  it("validates a complete valid job", () => {
    expect(JobSchema.safeParse(validJob).success).toBe(true);
  });

  it("only accepts source = 'manual'", () => {
    const result = JobSchema.safeParse({ ...validJob, source: "scraped" });
    expect(result.success).toBe(false);
  });

  it("rejects input_hash that is not 64 chars", () => {
    const result = JobSchema.safeParse({ ...validJob, input_hash: "abc123" });
    expect(result.success).toBe(false);
  });

  it("rejects description shorter than 10 chars", () => {
    const result = JobSchema.safeParse({ ...validJob, description: "short" });
    expect(result.success).toBe(false);
  });

  it("accepts valid status values", () => {
    const statuses = ["ingested", "analyzing", "analyzed", "optimizing", "ready", "applied", "rejected", "offer"] as const;
    for (const status of statuses) {
      expect(JobSchema.safeParse({ ...validJob, status }).success).toBe(true);
    }
  });

  it("rejects invalid status values", () => {
    const result = JobSchema.safeParse({ ...validJob, status: "scraped_applied" });
    expect(result.success).toBe(false);
  });
});

describe("JobAnalysisSchema", () => {
  const validAnalysis = {
    id: "analysis-001",
    created_at: "2024-01-01T00:00:00.000Z",
    updated_at: "2024-01-01T00:00:00.000Z",
    version: 1,
    job_id: "job-001",
    workflow_run_id: "run-001",
    input_hash: "a".repeat(64),
    required_skills: ["TypeScript", "React"],
    preferred_skills: ["GraphQL"],
    key_responsibilities: ["Build features", "Review PRs"],
    seniority_level: "senior" as const,
    remote_policy: "hybrid" as const,
    match_score: 82,
    match_reasoning: "Strong match on core skills",
    red_flags: [],
  };

  it("validates a complete job analysis", () => {
    expect(JobAnalysisSchema.safeParse(validAnalysis).success).toBe(true);
  });

  it("rejects match_score > 100", () => {
    const result = JobAnalysisSchema.safeParse({ ...validAnalysis, match_score: 101 });
    expect(result.success).toBe(false);
  });

  it("rejects match_score < 0", () => {
    const result = JobAnalysisSchema.safeParse({ ...validAnalysis, match_score: -1 });
    expect(result.success).toBe(false);
  });

  it("accepts optional salary_range", () => {
    const withSalary = {
      ...validAnalysis,
      salary_range: { min: 130000, max: 170000, currency: "USD" },
    };
    expect(JobAnalysisSchema.safeParse(withSalary).success).toBe(true);
  });
});
