import { z } from "zod";
import { AIProvider } from "../../ai/provider.js";
import { CVVersionSchema, type CVVersion } from "../../schemas/application.js";
import { type Job, type JobAnalysis } from "../../schemas/job.js";
import { type MasterCV } from "../../schemas/master-cv.js";
import { loadPrompt, interpolatePrompt, wrapJobDescription } from "../../prompts/loader.js";
import { hashInput } from "../hash.js";

const AICVOptimizationSchema = CVVersionSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  version: true,
  master_cv_id: true,
  job_id: true,
  workflow_run_id: true,
  input_hash: true,
});

type AICVOptimization = z.infer<typeof AICVOptimizationSchema>;

export async function runCVOptimizer(
  ai: AIProvider,
  job: Job,
  masterCv: MasterCV,
  jobAnalysis: JobAnalysis
): Promise<AICVOptimization> {
  const prompt = loadPrompt("cv_optimizer");

  const experienceJson = JSON.stringify(
    masterCv.experience.map((e) => ({
      id: e.id,
      company: e.company,
      title: e.title,
      highlights: e.highlights,
      technologies: e.technologies,
    }))
  );

  const userPrompt = interpolatePrompt(prompt.userTemplate, {
    job_title: job.title,
    company: job.company,
    job_description: wrapJobDescription(job.description),
    required_skills: jobAnalysis.required_skills.join(", "),
    preferred_skills: jobAnalysis.preferred_skills.join(", "),
    candidate_name: masterCv.full_name,
    candidate_summary: masterCv.summary,
    candidate_skills: masterCv.skills.join(", "),
    candidate_experience: experienceJson,
  });

  const result = await ai.generateJson(prompt.systemPrompt, userPrompt, AICVOptimizationSchema);

  // Safety: reordered_experience_ids must only reference existing IDs
  const validIds = new Set(masterCv.experience.map((e) => e.id));
  const safeReorderedIds = result.reordered_experience_ids.filter((id) => validIds.has(id));

  // Safety: tailored_highlights must only reference existing experience IDs
  const safeTailoredHighlights: Record<string, string[]> = {};
  for (const [id, highlights] of Object.entries(result.tailored_highlights)) {
    if (validIds.has(id)) {
      safeTailoredHighlights[id] = highlights;
    }
  }

  return {
    ...result,
    reordered_experience_ids: safeReorderedIds,
    tailored_highlights: safeTailoredHighlights,
  };
}

export function computeCVOptimizerInputHash(
  job: Job,
  masterCv: MasterCV,
  jobAnalysisId: string
): string {
  return hashInput({
    job_id: job.id,
    master_cv_id: masterCv.id,
    job_analysis_id: jobAnalysisId,
    description_hash: job.input_hash,
  });
}
