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

/**
 * Database adapter interface — all methods are async to support both
 * synchronous SQLite (via better-sqlite3 wrapped in promises) and
 * async Postgres/cloud databases.
 */
export interface DatabaseAdapter {
  // ── Lifecycle ─────────────────────────────────────────────────────────────
  initialize(): Promise<void>;
  close(): Promise<void>;

  // ── Master CV ─────────────────────────────────────────────────────────────
  getMasterCV(): Promise<MasterCV | null>;
  saveMasterCV(cv: MasterCV): Promise<void>;

  // ── Jobs ──────────────────────────────────────────────────────────────────
  createJob(job: Job): Promise<void>;
  getJob(id: string): Promise<Job | null>;
  listJobs(): Promise<Job[]>;
  updateJobStatus(id: string, status: Job["status"]): Promise<void>;

  // ── Job Analysis ──────────────────────────────────────────────────────────
  saveJobAnalysis(analysis: JobAnalysis): Promise<void>;
  getJobAnalysis(jobId: string, inputHash: string): Promise<JobAnalysis | null>;
  getLatestJobAnalysis(jobId: string): Promise<JobAnalysis | null>;

  // ── CV Versions ───────────────────────────────────────────────────────────
  saveCVVersion(version: CVVersion): Promise<void>;
  getCVVersion(jobId: string, inputHash: string): Promise<CVVersion | null>;
  getLatestCVVersion(jobId: string): Promise<CVVersion | null>;

  // ── Cover Letters ─────────────────────────────────────────────────────────
  saveCoverLetter(letter: CoverLetter): Promise<void>;
  getCoverLetter(jobId: string, inputHash: string): Promise<CoverLetter | null>;
  getLatestCoverLetter(jobId: string): Promise<CoverLetter | null>;
  approveCoverLetter(id: string): Promise<void>;

  // ── Application Packs ─────────────────────────────────────────────────────
  saveApplicationPack(pack: ApplicationPack): Promise<void>;
  getApplicationPack(jobId: string, inputHash: string): Promise<ApplicationPack | null>;
  getLatestApplicationPack(jobId: string): Promise<ApplicationPack | null>;
  approveApplicationPack(id: string): Promise<void>;

  // ── Applications ──────────────────────────────────────────────────────────
  createApplication(application: Application): Promise<void>;
  getApplication(id: string): Promise<Application | null>;
  listApplications(): Promise<Application[]>;
  updateApplicationStatus(id: string, status: Application["status"]): Promise<void>;

  // ── Workflow ──────────────────────────────────────────────────────────────
  saveWorkflowRun(run: WorkflowRun): Promise<void>;
  getWorkflowRun(id: string): Promise<WorkflowRun | null>;
  getLatestWorkflowRun(jobId: string): Promise<WorkflowRun | null>;
  logWorkflowEvent(event: WorkflowEvent): Promise<void>;
  getWorkflowEvents(runId: string): Promise<WorkflowEvent[]>;
}
