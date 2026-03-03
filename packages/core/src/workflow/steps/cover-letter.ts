import { z } from "zod";
import { AIProvider } from "../../ai/provider.js";
import { CoverLetterSchema, type CVVersion } from "../../schemas/application.js";
import { type Job, type JobAnalysis } from "../../schemas/job.js";
import { type MasterCV } from "../../schemas/master-cv.js";
import { loadPrompt, interpolatePrompt, wrapJobDescription } from "../../prompts/loader.js";
import { hashInput } from "../hash.js";

const AICoverLetterSchema = CoverLetterSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  version: true,
  job_id: true,
  workflow_run_id: true,
  input_hash: true,
  human_approved: true,
}).extend({
  tone: z.enum(["professional", "conversational", "enthusiastic"]).default("professional"),
  word_count: z.number().int().min(1).optional(),
});

type AICoverLetter = z.infer<typeof AICoverLetterSchema>;

export async function runCoverLetterGenerator(
  ai: AIProvider,
  job: Job,
  masterCv: MasterCV,
  jobAnalysis: JobAnalysis,
  cvVersion: Pick<CVVersion, "tailored_summary" | "highlighted_skills">
): Promise<AICoverLetter> {
  const prompt = loadPrompt("cover_letter");

  const userPrompt = interpolatePrompt(prompt.userTemplate, {
    job_title: job.title,
    company: job.company,
    job_description: wrapJobDescription(job.description),
    candidate_name: masterCv.full_name,
    tailored_summary: cvVersion.tailored_summary,
    highlighted_skills: cvVersion.highlighted_skills.join(", "),
    key_responsibilities: jobAnalysis.key_responsibilities.slice(0, 5).join("\n"),
    seniority_level: jobAnalysis.seniority_level,
  });

  const result = await ai.generateJson(prompt.systemPrompt, userPrompt, AICoverLetterSchema);

  // Ensure word count is computed if not provided
  const wordCount = result.word_count ?? result.content.split(/\s+/).length;
  // tone defaults to "professional" when AI omits it
  const tone = result.tone ?? "professional";

  return { ...result, tone, word_count: wordCount };
}

export function computeCoverLetterInputHash(
  job: Job,
  cvVersionId: string,
  jobAnalysisId: string
): string {
  return hashInput({
    job_id: job.id,
    cv_version_id: cvVersionId,
    job_analysis_id: jobAnalysisId,
  });
}
