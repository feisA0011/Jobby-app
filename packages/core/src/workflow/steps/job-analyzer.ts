import { z } from "zod";
import { AIProvider } from "../../ai/provider.js";
import { JobAnalysisSchema, type Job } from "../../schemas/job.js";
import { type MasterCV } from "../../schemas/master-cv.js";
import { loadPrompt, interpolatePrompt, wrapJobDescription } from "../../prompts/loader.js";
import { hashInput } from "../hash.js";

export type JobAnalysisOutput = z.infer<typeof JobAnalysisSchema>;

// Only the fields we want back from AI (minus DB fields we add ourselves)
const AIJobAnalysisSchema = JobAnalysisSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  version: true,
  job_id: true,
  workflow_run_id: true,
  input_hash: true,
});

type AIJobAnalysis = z.infer<typeof AIJobAnalysisSchema>;

export async function runJobAnalyzer(
  ai: AIProvider,
  job: Job,
  masterCv: MasterCV
): Promise<AIJobAnalysis> {
  const prompt = loadPrompt("job_analyzer");

  const userPrompt = interpolatePrompt(prompt.userTemplate, {
    job_title: job.title,
    company: job.company,
    job_description: wrapJobDescription(job.description),
    candidate_skills: masterCv.skills.join(", "),
    candidate_experience_summary: masterCv.experience
      .map((e) => `${e.title} at ${e.company} (${e.start_date}–${e.end_date ?? "Present"})`)
      .join("\n"),
  });

  const result = await ai.generateJson(prompt.systemPrompt, userPrompt, AIJobAnalysisSchema);

  // Clamp match_score to valid range
  return {
    ...result,
    match_score: Math.max(0, Math.min(100, result.match_score)),
    salary_range: result.salary_range
      ? { ...result.salary_range, currency: result.salary_range.currency ?? "USD" }
      : undefined,
  };
}

export function computeJobAnalysisInputHash(job: Job, masterCvId: string): string {
  return hashInput({ job_description: job.description, job_id: job.id, master_cv_id: masterCvId });
}
