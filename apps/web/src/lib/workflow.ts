import "server-only";
import { WorkflowEngine, type WorkflowStorageAdapter } from "@ajcc/core";
import { getDb } from "./db.js";
import { getAIProvider } from "./ai.js";
import type {
  JobAnalysis,
  CVVersion,
  CoverLetter,
  ApplicationPack,
  WorkflowRun,
  WorkflowEvent,
} from "@ajcc/core";

function dbToWorkflowAdapter(db: Awaited<ReturnType<typeof getDb>>): WorkflowStorageAdapter {
  return {
    getWorkflowRun: (id) => db.getWorkflowRun(id),
    saveWorkflowRun: (run) => db.saveWorkflowRun(run),
    getJobAnalysis: (jobId, hash) => db.getJobAnalysis(jobId, hash),
    saveJobAnalysis: (a) => db.saveJobAnalysis(a),
    getCVVersion: (jobId, hash) => db.getCVVersion(jobId, hash),
    saveCVVersion: (v) => db.saveCVVersion(v),
    getCoverLetter: (jobId, hash) => db.getCoverLetter(jobId, hash),
    saveCoverLetter: (l) => db.saveCoverLetter(l),
    getApplicationPack: (jobId, hash) => db.getApplicationPack(jobId, hash),
    saveApplicationPack: (p) => db.saveApplicationPack(p),
    logEvent: (event) => db.logWorkflowEvent(event),
  };
}

export async function createWorkflowEngine() {
  const db = await getDb();
  const ai = getAIProvider();
  const storage = dbToWorkflowAdapter(db);
  return new WorkflowEngine(ai, storage);
}
