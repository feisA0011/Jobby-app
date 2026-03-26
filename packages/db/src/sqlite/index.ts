import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type {
  MasterCV,
  Job,
  JobAnalysis,
  CVVersion,
  CoverLetter,
  ApplicationPack,
  Application,
  WorkflowRun,
  WorkflowEvent,
} from "@ajcc/core";
import type { DatabaseAdapter } from "../adapter.js";

type Row = Record<string, unknown>;

function toJson(value: unknown): string {
  return JSON.stringify(value);
}

function fromJson<T>(value: string | null | undefined): T {
  if (!value) return [] as unknown as T;
  return JSON.parse(value) as T;
}

function boolToInt(b: boolean): number {
  return b ? 1 : 0;
}

function intToBool(n: number | null | undefined): boolean {
  return n === 1;
}

export class SQLiteAdapter implements DatabaseAdapter {
  private db!: Database.Database;

  constructor(private readonly dbPath: string) {}

  async initialize(): Promise<void> {
    this.db = new Database(this.dbPath);
    this.db.pragma("journal_mode = WAL");
    this.db.pragma("foreign_keys = ON");

    const currentDir = dirname(fileURLToPath(import.meta.url));
    const migrationPath = join(currentDir, "..", "migrations", "001_initial.sql");
    const migration = readFileSync(migrationPath, "utf-8");

    // Run migration (idempotent due to IF NOT EXISTS)
    this.db.exec(migration);
  }

  async close(): Promise<void> {
    this.db.close();
  }

  // ── Master CV ──────────────────────────────────────────────────────────────
  async getMasterCV(): Promise<MasterCV | null> {
    const row = this.db.prepare("SELECT * FROM master_cv ORDER BY updated_at DESC LIMIT 1").get() as Row | undefined;
    if (!row) return null;
    return this.rowToMasterCV(row);
  }

  async saveMasterCV(cv: MasterCV): Promise<void> {
    this.db.prepare(`
      INSERT INTO master_cv (id, created_at, updated_at, version, full_name, email, phone, location, summary, experience, education, skills, certifications, links)
      VALUES (@id, @created_at, @updated_at, @version, @full_name, @email, @phone, @location, @summary, @experience, @education, @skills, @certifications, @links)
      ON CONFLICT(id) DO UPDATE SET
        updated_at = excluded.updated_at, version = excluded.version,
        full_name = excluded.full_name, email = excluded.email, phone = excluded.phone,
        location = excluded.location, summary = excluded.summary,
        experience = excluded.experience, education = excluded.education,
        skills = excluded.skills, certifications = excluded.certifications, links = excluded.links
    `).run({
      ...cv,
      experience: toJson(cv.experience),
      education: toJson(cv.education),
      skills: toJson(cv.skills),
      certifications: toJson(cv.certifications),
      links: cv.links ? toJson(cv.links) : null,
    });
  }

  // ── Jobs ───────────────────────────────────────────────────────────────────
  async createJob(job: Job): Promise<void> {
    this.db.prepare(`
      INSERT INTO jobs (id, created_at, updated_at, version, title, company, location, description, url, source, status, input_hash)
      VALUES (@id, @created_at, @updated_at, @version, @title, @company, @location, @description, @url, @source, @status, @input_hash)
    `).run({ ...job, location: job.location ?? null, url: job.url ?? null });
  }

  async getJob(id: string): Promise<Job | null> {
    const row = this.db.prepare("SELECT * FROM jobs WHERE id = ?").get(id) as Row | undefined;
    if (!row) return null;
    return row as unknown as Job;
  }

  async listJobs(): Promise<Job[]> {
    return this.db.prepare("SELECT * FROM jobs ORDER BY created_at DESC").all() as unknown as Job[];
  }

  async updateJobStatus(id: string, status: Job["status"]): Promise<void> {
    this.db.prepare("UPDATE jobs SET status = ?, updated_at = ? WHERE id = ?")
      .run(status, new Date().toISOString(), id);
  }

  // ── Job Analysis ───────────────────────────────────────────────────────────
  async saveJobAnalysis(a: JobAnalysis): Promise<void> {
    this.db.prepare(`
      INSERT INTO job_analysis (id, created_at, updated_at, version, job_id, workflow_run_id, input_hash, required_skills, preferred_skills, key_responsibilities, seniority_level, remote_policy, match_score, match_reasoning, red_flags, salary_range)
      VALUES (@id, @created_at, @updated_at, @version, @job_id, @workflow_run_id, @input_hash, @required_skills, @preferred_skills, @key_responsibilities, @seniority_level, @remote_policy, @match_score, @match_reasoning, @red_flags, @salary_range)
      ON CONFLICT(id) DO NOTHING
    `).run({
      ...a,
      required_skills: toJson(a.required_skills),
      preferred_skills: toJson(a.preferred_skills),
      key_responsibilities: toJson(a.key_responsibilities),
      red_flags: toJson(a.red_flags),
      salary_range: a.salary_range ? toJson(a.salary_range) : null,
    });
  }

  async getJobAnalysis(jobId: string, inputHash: string): Promise<JobAnalysis | null> {
    const row = this.db.prepare(
      "SELECT * FROM job_analysis WHERE job_id = ? AND input_hash = ? LIMIT 1"
    ).get(jobId, inputHash) as Row | undefined;
    if (!row) return null;
    return this.rowToJobAnalysis(row);
  }

  async getLatestJobAnalysis(jobId: string): Promise<JobAnalysis | null> {
    const row = this.db.prepare(
      "SELECT * FROM job_analysis WHERE job_id = ? ORDER BY created_at DESC LIMIT 1"
    ).get(jobId) as Row | undefined;
    if (!row) return null;
    return this.rowToJobAnalysis(row);
  }

  // ── CV Versions ────────────────────────────────────────────────────────────
  async saveCVVersion(v: CVVersion): Promise<void> {
    this.db.prepare(`
      INSERT INTO cv_versions (id, created_at, updated_at, version, master_cv_id, job_id, workflow_run_id, input_hash, tailored_summary, highlighted_skills, reordered_experience_ids, tailored_highlights, optimization_notes)
      VALUES (@id, @created_at, @updated_at, @version, @master_cv_id, @job_id, @workflow_run_id, @input_hash, @tailored_summary, @highlighted_skills, @reordered_experience_ids, @tailored_highlights, @optimization_notes)
      ON CONFLICT(id) DO NOTHING
    `).run({
      ...v,
      highlighted_skills: toJson(v.highlighted_skills),
      reordered_experience_ids: toJson(v.reordered_experience_ids),
      tailored_highlights: toJson(v.tailored_highlights),
    });
  }

  async getCVVersion(jobId: string, inputHash: string): Promise<CVVersion | null> {
    const row = this.db.prepare(
      "SELECT * FROM cv_versions WHERE job_id = ? AND input_hash = ? LIMIT 1"
    ).get(jobId, inputHash) as Row | undefined;
    if (!row) return null;
    return this.rowToCVVersion(row);
  }

  async getLatestCVVersion(jobId: string): Promise<CVVersion | null> {
    const row = this.db.prepare(
      "SELECT * FROM cv_versions WHERE job_id = ? ORDER BY created_at DESC LIMIT 1"
    ).get(jobId) as Row | undefined;
    if (!row) return null;
    return this.rowToCVVersion(row);
  }

  // ── Cover Letters ──────────────────────────────────────────────────────────
  async saveCoverLetter(l: CoverLetter): Promise<void> {
    this.db.prepare(`
      INSERT INTO cover_letters (id, created_at, updated_at, version, job_id, workflow_run_id, input_hash, content, tone, word_count, human_approved)
      VALUES (@id, @created_at, @updated_at, @version, @job_id, @workflow_run_id, @input_hash, @content, @tone, @word_count, @human_approved)
      ON CONFLICT(id) DO NOTHING
    `).run({ ...l, human_approved: boolToInt(l.human_approved) });
  }

  async getCoverLetter(jobId: string, inputHash: string): Promise<CoverLetter | null> {
    const row = this.db.prepare(
      "SELECT * FROM cover_letters WHERE job_id = ? AND input_hash = ? LIMIT 1"
    ).get(jobId, inputHash) as Row | undefined;
    if (!row) return null;
    return { ...row, human_approved: intToBool(row["human_approved"] as number) } as unknown as CoverLetter;
  }

  async getLatestCoverLetter(jobId: string): Promise<CoverLetter | null> {
    const row = this.db.prepare(
      "SELECT * FROM cover_letters WHERE job_id = ? ORDER BY created_at DESC LIMIT 1"
    ).get(jobId) as Row | undefined;
    if (!row) return null;
    return { ...row, human_approved: intToBool(row["human_approved"] as number) } as unknown as CoverLetter;
  }

  async approveCoverLetter(id: string): Promise<void> {
    this.db.prepare("UPDATE cover_letters SET human_approved = 1, updated_at = ? WHERE id = ?")
      .run(new Date().toISOString(), id);
  }

  // ── Application Packs ──────────────────────────────────────────────────────
  async saveApplicationPack(p: ApplicationPack): Promise<void> {
    this.db.prepare(`
      INSERT INTO application_packs (id, created_at, updated_at, version, job_id, workflow_run_id, cv_version_id, cover_letter_id, email_draft, email_subject, pdf_path, human_approved)
      VALUES (@id, @created_at, @updated_at, @version, @job_id, @workflow_run_id, @cv_version_id, @cover_letter_id, @email_draft, @email_subject, @pdf_path, @human_approved)
      ON CONFLICT(id) DO NOTHING
    `).run({
      ...p,
      pdf_path: p.pdf_path ?? null,
      human_approved: boolToInt(p.human_approved),
    });
  }

  async getApplicationPack(jobId: string, inputHash: string): Promise<ApplicationPack | null> {
    // Application packs don't have their own input_hash in schema but we join via workflow
    const row = this.db.prepare(
      "SELECT ap.* FROM application_packs ap JOIN workflow_runs wr ON ap.workflow_run_id = wr.id WHERE ap.job_id = ? ORDER BY ap.created_at DESC LIMIT 1"
    ).get(jobId) as Row | undefined;
    if (!row) return null;
    void inputHash; // Future: use for cache key
    return { ...row, human_approved: intToBool(row["human_approved"] as number) } as unknown as ApplicationPack;
  }

  async getLatestApplicationPack(jobId: string): Promise<ApplicationPack | null> {
    const row = this.db.prepare(
      "SELECT * FROM application_packs WHERE job_id = ? ORDER BY created_at DESC LIMIT 1"
    ).get(jobId) as Row | undefined;
    if (!row) return null;
    return { ...row, human_approved: intToBool(row["human_approved"] as number) } as unknown as ApplicationPack;
  }

  async approveApplicationPack(id: string): Promise<void> {
    this.db.prepare("UPDATE application_packs SET human_approved = 1, updated_at = ? WHERE id = ?")
      .run(new Date().toISOString(), id);
  }

  // ── Applications ───────────────────────────────────────────────────────────
  async createApplication(a: Application): Promise<void> {
    this.db.prepare(`
      INSERT INTO applications (id, created_at, updated_at, version, job_id, application_pack_id, status, submitted_at, notes, next_action, next_action_date)
      VALUES (@id, @created_at, @updated_at, @version, @job_id, @application_pack_id, @status, @submitted_at, @notes, @next_action, @next_action_date)
    `).run({
      ...a,
      submitted_at: a.submitted_at ?? null,
      next_action: a.next_action ?? null,
      next_action_date: a.next_action_date ?? null,
    });
  }

  async getApplication(id: string): Promise<Application | null> {
    return this.db.prepare("SELECT * FROM applications WHERE id = ?").get(id) as Application | null;
  }

  async listApplications(): Promise<Application[]> {
    return this.db.prepare("SELECT * FROM applications ORDER BY updated_at DESC").all() as Application[];
  }

  async updateApplicationStatus(id: string, status: Application["status"]): Promise<void> {
    this.db.prepare("UPDATE applications SET status = ?, updated_at = ? WHERE id = ?")
      .run(status, new Date().toISOString(), id);
  }

  // ── Workflow ───────────────────────────────────────────────────────────────
  async saveWorkflowRun(run: WorkflowRun): Promise<void> {
    this.db.prepare(`
      INSERT INTO workflow_runs (id, created_at, updated_at, job_id, master_cv_id, status, current_step, steps)
      VALUES (@id, @created_at, @updated_at, @job_id, @master_cv_id, @status, @current_step, @steps)
      ON CONFLICT(id) DO UPDATE SET
        updated_at = excluded.updated_at, status = excluded.status,
        current_step = excluded.current_step, steps = excluded.steps
    `).run({
      ...run,
      current_step: run.current_step ?? null,
      steps: toJson(run.steps),
    });
  }

  async getWorkflowRun(id: string): Promise<WorkflowRun | null> {
    const row = this.db.prepare("SELECT * FROM workflow_runs WHERE id = ?").get(id) as Row | undefined;
    if (!row) return null;
    return { ...row, steps: fromJson(row["steps"] as string) } as unknown as WorkflowRun;
  }

  async getLatestWorkflowRun(jobId: string): Promise<WorkflowRun | null> {
    const row = this.db.prepare(
      "SELECT * FROM workflow_runs WHERE job_id = ? ORDER BY created_at DESC LIMIT 1"
    ).get(jobId) as Row | undefined;
    if (!row) return null;
    return { ...row, steps: fromJson(row["steps"] as string) } as unknown as WorkflowRun;
  }

  async logWorkflowEvent(event: WorkflowEvent): Promise<void> {
    this.db.prepare(`
      INSERT INTO workflow_events (workflow_run_id, timestamp, level, step, message, data)
      VALUES (@workflow_run_id, @timestamp, @level, @step, @message, @data)
    `).run({
      ...event,
      step: event.step ?? null,
      data: event.data ? toJson(event.data) : null,
    });
  }

  async getWorkflowEvents(runId: string): Promise<WorkflowEvent[]> {
    const rows = this.db.prepare(
      "SELECT * FROM workflow_events WHERE workflow_run_id = ? ORDER BY timestamp ASC"
    ).all(runId) as Row[];
    return rows.map((r) => ({
      workflow_run_id: r["workflow_run_id"] as string,
      timestamp: r["timestamp"] as string,
      level: r["level"] as WorkflowEvent["level"],
      step: r["step"] as WorkflowEvent["step"] | undefined,
      message: r["message"] as string,
      data: r["data"] ? fromJson(r["data"] as string) : undefined,
    }));
  }

  // ── Private helpers ────────────────────────────────────────────────────────
  private rowToMasterCV(row: Row): MasterCV {
    return {
      ...(row as unknown as MasterCV),
      experience: fromJson(row["experience"] as string),
      education: fromJson(row["education"] as string),
      skills: fromJson(row["skills"] as string),
      certifications: fromJson(row["certifications"] as string),
      links: row["links"] ? fromJson(row["links"] as string) : undefined,
    };
  }

  private rowToJobAnalysis(row: Row): JobAnalysis {
    return {
      ...(row as unknown as JobAnalysis),
      required_skills: fromJson(row["required_skills"] as string),
      preferred_skills: fromJson(row["preferred_skills"] as string),
      key_responsibilities: fromJson(row["key_responsibilities"] as string),
      red_flags: fromJson(row["red_flags"] as string),
      salary_range: row["salary_range"] ? fromJson(row["salary_range"] as string) : undefined,
    };
  }

  private rowToCVVersion(row: Row): CVVersion {
    return {
      ...(row as unknown as CVVersion),
      highlighted_skills: fromJson(row["highlighted_skills"] as string),
      reordered_experience_ids: fromJson(row["reordered_experience_ids"] as string),
      tailored_highlights: fromJson(row["tailored_highlights"] as string),
    };
  }
}

/** In-memory storage adapter for workflow engine (testing / stateless web requests) */
export class InMemoryStorageAdapter implements DatabaseAdapter {
  private masterCV: MasterCV | null = null;
  private jobs = new Map<string, Job>();
  private analyses = new Map<string, JobAnalysis>();
  private cvVersions = new Map<string, CVVersion>();
  private coverLetters = new Map<string, CoverLetter>();
  private packs = new Map<string, ApplicationPack>();
  private applications = new Map<string, Application>();
  private workflowRuns = new Map<string, WorkflowRun>();
  private events: WorkflowEvent[] = [];

  async initialize() {}
  async close() {}

  async getMasterCV() { return this.masterCV; }
  async saveMasterCV(cv: MasterCV) { this.masterCV = cv; }

  async createJob(job: Job) { this.jobs.set(job.id, job); }
  async getJob(id: string) { return this.jobs.get(id) ?? null; }
  async listJobs() { return [...this.jobs.values()].sort((a, b) => b.created_at.localeCompare(a.created_at)); }
  async updateJobStatus(id: string, status: Job["status"]) {
    const j = this.jobs.get(id);
    if (j) this.jobs.set(id, { ...j, status });
  }

  async saveJobAnalysis(a: JobAnalysis) { this.analyses.set(`${a.job_id}:${a.input_hash}`, a); }
  async getJobAnalysis(jobId: string, inputHash: string) { return this.analyses.get(`${jobId}:${inputHash}`) ?? null; }
  async getLatestJobAnalysis(jobId: string) {
    return [...this.analyses.values()].filter((a) => a.job_id === jobId).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  }

  async saveCVVersion(v: CVVersion) { this.cvVersions.set(`${v.job_id}:${v.input_hash}`, v); }
  async getCVVersion(jobId: string, inputHash: string) { return this.cvVersions.get(`${jobId}:${inputHash}`) ?? null; }
  async getLatestCVVersion(jobId: string) {
    return [...this.cvVersions.values()].filter((v) => v.job_id === jobId).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  }

  async saveCoverLetter(l: CoverLetter) { this.coverLetters.set(`${l.job_id}:${l.input_hash}`, l); }
  async getCoverLetter(jobId: string, inputHash: string) { return this.coverLetters.get(`${jobId}:${inputHash}`) ?? null; }
  async getLatestCoverLetter(jobId: string) {
    return [...this.coverLetters.values()].filter((l) => l.job_id === jobId).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  }
  async approveCoverLetter(id: string) {
    for (const [k, v] of this.coverLetters) {
      if (v.id === id) this.coverLetters.set(k, { ...v, human_approved: true });
    }
  }

  async saveApplicationPack(p: ApplicationPack) { this.packs.set(p.id, p); }
  async getApplicationPack(_jobId: string, _inputHash: string) { return null; }
  async getLatestApplicationPack(jobId: string) {
    return [...this.packs.values()].filter((p) => p.job_id === jobId).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  }
  async approveApplicationPack(id: string) {
    const p = this.packs.get(id);
    if (p) this.packs.set(id, { ...p, human_approved: true });
  }

  async createApplication(a: Application) { this.applications.set(a.id, a); }
  async getApplication(id: string) { return this.applications.get(id) ?? null; }
  async listApplications() { return [...this.applications.values()]; }
  async updateApplicationStatus(id: string, status: Application["status"]) {
    const a = this.applications.get(id);
    if (a) this.applications.set(id, { ...a, status });
  }

  async saveWorkflowRun(run: WorkflowRun) { this.workflowRuns.set(run.id, run); }
  async getWorkflowRun(id: string) { return this.workflowRuns.get(id) ?? null; }
  async getLatestWorkflowRun(jobId: string) {
    return [...this.workflowRuns.values()].filter((r) => r.job_id === jobId).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  }
  async logWorkflowEvent(event: WorkflowEvent) { this.events.push(event); }
  async getWorkflowEvents(runId: string) { return this.events.filter((e) => e.workflow_run_id === runId); }
}
