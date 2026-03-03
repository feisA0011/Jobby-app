import { z } from "zod";
import { AIProvider } from "../../ai/provider.js";
import { ApplicationPackSchema, type CVVersion, type CoverLetter } from "../../schemas/application.js";
import { type Job } from "../../schemas/job.js";
import { type MasterCV } from "../../schemas/master-cv.js";
import { loadPrompt, interpolatePrompt, wrapJobDescription } from "../../prompts/loader.js";
import { hashInput } from "../hash.js";

const AIPackagerSchema = ApplicationPackSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  version: true,
  job_id: true,
  workflow_run_id: true,
  cv_version_id: true,
  cover_letter_id: true,
  pdf_path: true,
  human_approved: true,
});

type AIPackagerOutput = z.infer<typeof AIPackagerSchema>;

export async function runPackager(
  ai: AIProvider,
  job: Job,
  masterCv: MasterCV,
  cvVersion: Pick<CVVersion, "tailored_summary">,
  coverLetter: Pick<CoverLetter, "content">
): Promise<AIPackagerOutput> {
  const prompt = loadPrompt("packager");

  const userPrompt = interpolatePrompt(prompt.userTemplate, {
    job_title: job.title,
    company: job.company,
    job_description: wrapJobDescription(job.description),
    candidate_name: masterCv.full_name,
    candidate_email: masterCv.email,
    tailored_summary: cvVersion.tailored_summary,
    cover_letter_preview: coverLetter.content.slice(0, 300),
  });

  return ai.generateJson(prompt.systemPrompt, userPrompt, AIPackagerSchema);
}

export function computePackagerInputHash(
  cvVersionId: string,
  coverLetterId: string
): string {
  return hashInput({ cv_version_id: cvVersionId, cover_letter_id: coverLetterId });
}
