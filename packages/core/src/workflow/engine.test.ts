import { describe, it, expect, beforeEach } from "vitest";
import { WorkflowEngine, type WorkflowStorageAdapter } from "./engine.js";
import { createDefaultMockProvider } from "../ai/mock-provider.js";
import type { MasterCV, Job } from "../schemas/index.js";

// Inline in-memory adapter for isolation
class TestStorageAdapter implements WorkflowStorageAdapter {
  private runs = new Map<string, import("../schemas/workflow.js").WorkflowRun>();
  private analyses = new Map<string, import("../schemas/job.js").JobAnalysis>();
  private cvVersions = new Map<string, import("../schemas/application.js").CVVersion>();
  private coverLetters = new Map<string, import("../schemas/application.js").CoverLetter>();
  private packs = new Map<string, import("../schemas/application.js").ApplicationPack>();
  readonly events: import("../schemas/workflow.js").WorkflowEvent[] = [];

  async getWorkflowRun(id: string) { return this.runs.get(id) ?? null; }
  async saveWorkflowRun(run: import("../schemas/workflow.js").WorkflowRun) { this.runs.set(run.id, run); }
  async getJobAnalysis(jobId: string, hash: string) { return this.analyses.get(`${jobId}:${hash}`) ?? null; }
  async saveJobAnalysis(a: import("../schemas/job.js").JobAnalysis) { this.analyses.set(`${a.job_id}:${a.input_hash}`, a); }
  async getCVVersion(jobId: string, hash: string) { return this.cvVersions.get(`${jobId}:${hash}`) ?? null; }
  async saveCVVersion(v: import("../schemas/application.js").CVVersion) { this.cvVersions.set(`${v.job_id}:${v.input_hash}`, v); }
  async getCoverLetter(jobId: string, hash: string) { return this.coverLetters.get(`${jobId}:${hash}`) ?? null; }
  async saveCoverLetter(l: import("../schemas/application.js").CoverLetter) { this.coverLetters.set(`${l.job_id}:${l.input_hash}`, l); }
  async getApplicationPack(jobId: string, _hash: string) { return null; }
  async saveApplicationPack(p: import("../schemas/application.js").ApplicationPack) { this.packs.set(p.id, p); }
  async logEvent(event: import("../schemas/workflow.js").WorkflowEvent) { this.events.push(event); }
}

function makeTestJob(overrides: Partial<Job> = {}): Job {
  return {
    id: "job-test-001",
    created_at: "2024-01-01T00:00:00.000Z",
    updated_at: "2024-01-01T00:00:00.000Z",
    version: 1,
    title: "Senior TypeScript Engineer",
    company: "TestCorp",
    location: "Remote",
    description:
      "We are looking for a senior TypeScript engineer with 5+ years of experience building scalable applications.",
    source: "manual",
    status: "ingested",
    input_hash: "a".repeat(64),
    ...overrides,
  };
}

function makeTestCV(): MasterCV {
  return {
    id: "cv-test-001",
    created_at: "2024-01-01T00:00:00.000Z",
    updated_at: "2024-01-01T00:00:00.000Z",
    version: 1,
    full_name: "Jane Doe",
    email: "jane@example.com",
    summary: "Senior software engineer with 8 years of experience.",
    skills: ["TypeScript", "React", "Node.js", "PostgreSQL"],
    experience: [
      {
        id: "exp-001",
        company: "Acme Corp",
        title: "Senior Engineer",
        start_date: "2020-01",
        end_date: null,
        description: "Led frontend development",
        highlights: ["Built core product", "Mentored 3 juniors"],
        technologies: ["TypeScript", "React"],
      },
    ],
    education: [],
    certifications: [],
  };
}

describe("WorkflowEngine", () => {
  let storage: TestStorageAdapter;
  let engine: WorkflowEngine;

  beforeEach(() => {
    storage = new TestStorageAdapter();
    const ai = createDefaultMockProvider();
    engine = new WorkflowEngine(ai, storage);
  });

  it("runs all 4 steps and returns completed status", async () => {
    const job = makeTestJob();
    const cv = makeTestCV();

    const run = await engine.run(job, cv);
    expect(run.status).toBe("completed");
  }, 15_000);

  it("logs events throughout the workflow", async () => {
    const job = makeTestJob();
    const cv = makeTestCV();

    await engine.run(job, cv);
    expect(storage.events.length).toBeGreaterThan(0);
    expect(storage.events.some((e) => e.message.includes("Workflow started"))).toBe(true);
    expect(storage.events.some((e) => e.message.includes("Workflow completed"))).toBe(true);
  }, 15_000);

  it("uses cache for repeated runs with same input", async () => {
    const job = makeTestJob();
    const cv = makeTestCV();

    // First run
    await engine.run(job, cv);
    const eventsAfterFirst = storage.events.length;

    // Second run — should use cached outputs
    const run2 = await engine.run(job, cv);
    expect(run2.status).toBe("completed");

    // Steps should be marked as skipped (cache hits)
    const skippedSteps = Object.values(run2.steps).filter((s) => s.status === "skipped");
    expect(skippedSteps.length).toBeGreaterThan(0);
  }, 30_000);

  it("marks job_id on all workflow run records", async () => {
    const job = makeTestJob({ id: "specific-job-123" });
    const cv = makeTestCV();

    const run = await engine.run(job, cv);
    expect(run.job_id).toBe("specific-job-123");
  }, 15_000);
});
