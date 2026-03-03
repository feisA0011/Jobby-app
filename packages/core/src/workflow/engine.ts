import { randomUUID } from "node:crypto";
import { AIProvider } from "../ai/provider.js";
import { type Job, type JobAnalysis } from "../schemas/job.js";
import { type MasterCV } from "../schemas/master-cv.js";
import { type CVVersion, type CoverLetter, type ApplicationPack } from "../schemas/application.js";
import {
  type WorkflowRun,
  type WorkflowStep,
  type WorkflowEvent,
  WorkflowStepNameSchema,
} from "../schemas/workflow.js";
import { runJobAnalyzer, computeJobAnalysisInputHash } from "./steps/job-analyzer.js";
import { runCVOptimizer, computeCVOptimizerInputHash } from "./steps/cv-optimizer.js";
import { runCoverLetterGenerator, computeCoverLetterInputHash } from "./steps/cover-letter.js";
import { runPackager, computePackagerInputHash } from "./steps/packager.js";
import { hashString } from "./hash.js";

export interface WorkflowStorageAdapter {
  getWorkflowRun(id: string): Promise<WorkflowRun | null>;
  saveWorkflowRun(run: WorkflowRun): Promise<void>;
  getJobAnalysis(jobId: string, inputHash: string): Promise<JobAnalysis | null>;
  saveJobAnalysis(analysis: JobAnalysis): Promise<void>;
  getCVVersion(jobId: string, inputHash: string): Promise<CVVersion | null>;
  saveCVVersion(version: CVVersion): Promise<void>;
  getCoverLetter(jobId: string, inputHash: string): Promise<CoverLetter | null>;
  saveCoverLetter(letter: CoverLetter): Promise<void>;
  getApplicationPack(jobId: string, inputHash: string): Promise<ApplicationPack | null>;
  saveApplicationPack(pack: ApplicationPack): Promise<void>;
  logEvent(event: WorkflowEvent): Promise<void>;
}

export interface WorkflowEngineOptions {
  onStepComplete?: (step: WorkflowStep, run: WorkflowRun) => void;
  onStepFailed?: (step: WorkflowStep, run: WorkflowRun, error: Error) => void;
}

export class WorkflowEngine {
  constructor(
    private readonly ai: AIProvider,
    private readonly storage: WorkflowStorageAdapter,
    private readonly options: WorkflowEngineOptions = {}
  ) {}

  async run(job: Job, masterCv: MasterCV): Promise<WorkflowRun> {
    const now = new Date().toISOString();
    const runId = randomUUID();

    const run: WorkflowRun = {
      id: runId,
      created_at: now,
      updated_at: now,
      job_id: job.id,
      master_cv_id: masterCv.id,
      status: "running",
      current_step: "job_analysis",
      steps: {
        job_analysis: { name: "job_analysis", status: "pending", retry_count: 0 },
        cv_optimization: { name: "cv_optimization", status: "pending", retry_count: 0 },
        cover_letter: { name: "cover_letter", status: "pending", retry_count: 0 },
        packaging: { name: "packaging", status: "pending", retry_count: 0 },
      },
    };

    await this.storage.saveWorkflowRun(run);
    await this.log(run, "info", undefined, `Workflow started with provider: ${this.ai.name}`);

    // ─── Step 1: Job Analysis ────────────────────────────────────────────────
    const analysisHash = computeJobAnalysisInputHash(job, masterCv.id);
    let analysis: JobAnalysis;

    const cachedAnalysis = await this.storage.getJobAnalysis(job.id, analysisHash);
    if (cachedAnalysis) {
      await this.log(run, "info", "job_analysis", "Cache hit — skipping job analysis");
      analysis = cachedAnalysis;
      run.steps["job_analysis"] = { name: "job_analysis", status: "skipped", input_hash: analysisHash, retry_count: 0 };
    } else {
      analysis = await this.runStep(run, "job_analysis", analysisHash, async () => {
        const output = await runJobAnalyzer(this.ai, job, masterCv);
        const saved: JobAnalysis = {
          id: randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          version: 1,
          job_id: job.id,
          workflow_run_id: runId,
          input_hash: analysisHash,
          ...output,
        };
        await this.storage.saveJobAnalysis(saved);
        return saved;
      });
    }

    // ─── Step 2: CV Optimization ─────────────────────────────────────────────
    const cvHash = computeCVOptimizerInputHash(job, masterCv, analysis.id);
    let cvVersion: CVVersion;

    const cachedCV = await this.storage.getCVVersion(job.id, cvHash);
    if (cachedCV) {
      await this.log(run, "info", "cv_optimization", "Cache hit — skipping CV optimization");
      cvVersion = cachedCV;
      run.steps["cv_optimization"] = { name: "cv_optimization", status: "skipped", input_hash: cvHash, retry_count: 0 };
    } else {
      cvVersion = await this.runStep(run, "cv_optimization", cvHash, async () => {
        const output = await runCVOptimizer(this.ai, job, masterCv, analysis);
        const saved: CVVersion = {
          id: randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          version: 1,
          master_cv_id: masterCv.id,
          job_id: job.id,
          workflow_run_id: runId,
          input_hash: cvHash,
          ...output,
        };
        await this.storage.saveCVVersion(saved);
        return saved;
      });
    }

    // ─── Step 3: Cover Letter ────────────────────────────────────────────────
    const clHash = computeCoverLetterInputHash(job, cvVersion.id, analysis.id);
    let coverLetter: CoverLetter;

    const cachedCL = await this.storage.getCoverLetter(job.id, clHash);
    if (cachedCL) {
      await this.log(run, "info", "cover_letter", "Cache hit — skipping cover letter");
      coverLetter = cachedCL;
      run.steps["cover_letter"] = { name: "cover_letter", status: "skipped", input_hash: clHash, retry_count: 0 };
    } else {
      coverLetter = await this.runStep(run, "cover_letter", clHash, async () => {
        const output = await runCoverLetterGenerator(this.ai, job, masterCv, analysis, cvVersion);
        const saved: CoverLetter = {
          id: randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          version: 1,
          job_id: job.id,
          workflow_run_id: runId,
          input_hash: clHash,
          human_approved: false,
          ...output,
          word_count: output.word_count ?? output.content.split(/\s+/).length,
        };
        await this.storage.saveCoverLetter(saved);
        return saved;
      });
    }

    // ─── Step 4: Packaging ───────────────────────────────────────────────────
    const packHash = computePackagerInputHash(cvVersion.id, coverLetter.id);
    let appPack: ApplicationPack;

    const cachedPack = await this.storage.getApplicationPack(job.id, packHash);
    if (cachedPack) {
      await this.log(run, "info", "packaging", "Cache hit — skipping packaging");
      appPack = cachedPack;
      run.steps["packaging"] = { name: "packaging", status: "skipped", input_hash: packHash, retry_count: 0 };
    } else {
      appPack = await this.runStep(run, "packaging", packHash, async () => {
        const output = await runPackager(this.ai, job, masterCv, cvVersion, coverLetter);
        const saved: ApplicationPack = {
          id: randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          version: 1,
          job_id: job.id,
          workflow_run_id: runId,
          cv_version_id: cvVersion.id,
          cover_letter_id: coverLetter.id,
          human_approved: false,
          ...output,
        };
        await this.storage.saveApplicationPack(saved);
        return saved;
      });
    }

    // ─── Complete ────────────────────────────────────────────────────────────
    run.status = "completed";
    run.current_step = undefined;
    run.updated_at = new Date().toISOString();
    await this.storage.saveWorkflowRun(run);
    await this.log(run, "info", undefined, "Workflow completed successfully");

    // Suppress unused variable warning
    void appPack;

    return run;
  }

  private async runStep<T>(
    run: WorkflowRun,
    stepName: WorkflowRun["current_step"] & string,
    inputHash: string,
    fn: () => Promise<T>
  ): Promise<T> {
    const step = run.steps[stepName as keyof typeof run.steps];
    if (!step) throw new Error(`Unknown step: ${stepName}`);

    step.status = "running";
    step.input_hash = inputHash;
    step.started_at = new Date().toISOString();
    run.current_step = stepName as WorkflowRun["current_step"];
    run.updated_at = new Date().toISOString();
    await this.storage.saveWorkflowRun(run);
    await this.log(run, "info", stepName as WorkflowRun["current_step"], `Step started`);

    try {
      const result = await fn();
      step.status = "completed";
      step.completed_at = new Date().toISOString();
      run.updated_at = new Date().toISOString();
      await this.storage.saveWorkflowRun(run);
      await this.log(run, "info", stepName as WorkflowRun["current_step"], `Step completed`);
      this.options.onStepComplete?.(step, run);
      return result;
    } catch (err) {
      step.status = "failed";
      step.error = err instanceof Error ? err.message : String(err);
      step.completed_at = new Date().toISOString();
      run.status = "failed";
      run.updated_at = new Date().toISOString();
      await this.storage.saveWorkflowRun(run);
      await this.log(run, "error", stepName as WorkflowRun["current_step"], `Step failed: ${step.error}`);
      this.options.onStepFailed?.(step, run, err instanceof Error ? err : new Error(String(err)));
      throw err;
    }
  }

  private async log(
    run: WorkflowRun,
    level: WorkflowEvent["level"],
    step: WorkflowEvent["step"],
    message: string,
    data?: Record<string, unknown>
  ): Promise<void> {
    await this.storage.logEvent({
      workflow_run_id: run.id,
      timestamp: new Date().toISOString(),
      level,
      step,
      message,
      data,
    });
  }
}
