/**
 * Tauri IPC command wrappers.
 * All heavy lifting (SQLite, AI, PDF) is done in the Rust backend.
 * This file provides type-safe wrappers for invoke() calls.
 */

import type { Job, MasterCV, WorkflowRun } from "@ajcc/core";

// Dynamic import to avoid errors in browser/test environments
const invokeCmd = async <T>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
  if (typeof window === "undefined" || !("__TAURI__" in window)) {
    throw new Error("Not running in Tauri context");
  }
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
};

export const tauriCommands = {
  async saveMasterCV(cv: Omit<MasterCV, "id" | "created_at" | "updated_at" | "version">): Promise<string> {
    return invokeCmd<string>("save_master_cv", { cv });
  },

  async getMasterCV(): Promise<MasterCV | null> {
    return invokeCmd<MasterCV | null>("get_master_cv");
  },

  async createJob(job: {
    title: string;
    company: string;
    location?: string;
    description: string;
    url?: string;
  }): Promise<string> {
    return invokeCmd<string>("create_job", { job });
  },

  async listJobs(): Promise<Job[]> {
    return invokeCmd<Job[]>("list_jobs");
  },

  async runWorkflow(jobId: string): Promise<WorkflowRun> {
    return invokeCmd<WorkflowRun>("run_workflow", { jobId });
  },

  async exportPdf(jobId: string): Promise<string> {
    return invokeCmd<string>("export_pdf", { jobId });
  },

  async getDbPath(): Promise<string> {
    return invokeCmd<string>("get_db_path");
  },
};
