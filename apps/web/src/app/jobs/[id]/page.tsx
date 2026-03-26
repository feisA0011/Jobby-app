import { notFound } from "next/navigation";
import Link from "next/link";
import { getDb } from "@/lib/db";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: PageProps) {
  const { id } = await params;
  const db = await getDb();

  const job = await db.getJob(id);
  if (!job) notFound();

  const analysis = await db.getLatestJobAnalysis(id);
  const cvVersion = await db.getLatestCVVersion(id);
  const coverLetter = await db.getLatestCoverLetter(id);
  const appPack = await db.getLatestApplicationPack(id);
  const workflowRun = await db.getLatestWorkflowRun(id);

  const steps = [
    { label: "Job Analysis", done: !!analysis },
    { label: "CV Optimization", done: !!cvVersion },
    { label: "Cover Letter", done: !!coverLetter },
    { label: "Application Pack", done: !!appPack },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">← Dashboard</Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{job.title}</h1>
              <p className="text-sm text-gray-500">{job.company}{job.location ? ` · ${job.location}` : ""}</p>
            </div>
          </div>
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
            {job.status}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Workflow progress */}
          <div className="lg:col-span-1">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-sm font-semibold text-gray-900">Workflow Progress</h2>
              <ol className="space-y-3">
                {steps.map((step, i) => (
                  <li key={step.label} className="flex items-center gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          step.done ? "bg-green-500 text-white" : "border-2 border-gray-300 text-gray-400"
                        }`}
                      >
                        {step.done ? "✓" : i + 1}
                      </span>
                      {i < steps.length - 1 && (
                        <div className={`mt-0.5 h-6 w-0.5 ${step.done ? "bg-green-400" : "bg-gray-200"}`} />
                      )}
                    </div>
                    <span className={`text-sm ${step.done ? "text-gray-900 font-medium" : "text-gray-400"}`}>
                      {step.label}
                    </span>
                  </li>
                ))}
              </ol>

              {!workflowRun && (
                <form action={`/api/workflow`} method="POST">
                  <input type="hidden" name="jobId" value={job.id} />
                  <button
                    type="submit"
                    className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                  >
                    Run AI Workflow →
                  </button>
                </form>
              )}
              {workflowRun?.status === "running" && (
                <p className="mt-4 text-center text-xs text-indigo-600 animate-pulse">Running…</p>
              )}
              {workflowRun?.status === "failed" && (
                <p className="mt-4 text-center text-xs text-red-600">Workflow failed. Try again.</p>
              )}
            </div>
          </div>

          {/* Output panels */}
          <div className="space-y-6 lg:col-span-2">
            {/* Job Analysis */}
            {analysis && (
              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-gray-900">Job Analysis</h2>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    analysis.match_score >= 70 ? "bg-green-100 text-green-700" :
                    analysis.match_score >= 50 ? "bg-yellow-100 text-yellow-700" :
                    "bg-red-100 text-red-700"
                  }`}>
                    {analysis.match_score}% match
                  </span>
                </div>
                <p className="mb-4 text-sm text-gray-700">{analysis.match_reasoning}</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Required Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.required_skills.map((s) => (
                        <span key={s} className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs text-blue-700">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Preferred Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.preferred_skills.map((s) => (
                        <span key={s} className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs text-purple-700">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
                {analysis.red_flags.length > 0 && (
                  <div className="mt-4 rounded-lg bg-yellow-50 p-3">
                    <p className="text-xs font-medium text-yellow-800">⚠ Red Flags</p>
                    <ul className="mt-1 list-inside list-disc space-y-0.5">
                      {analysis.red_flags.map((f) => (
                        <li key={f} className="text-xs text-yellow-700">{f}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {/* CV Version */}
            {cvVersion && (
              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="mb-3 text-sm font-semibold text-gray-900">Optimized CV Summary</h2>
                <p className="text-sm text-gray-700">{cvVersion.tailored_summary}</p>
                <div className="mt-4">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Highlighted Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {cvVersion.highlighted_skills.map((s) => (
                      <span key={s} className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs text-indigo-700">{s}</span>
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-xs text-gray-400">{cvVersion.optimization_notes}</p>
              </section>
            )}

            {/* Cover Letter */}
            {coverLetter && (
              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-gray-900">Cover Letter</h2>
                  {coverLetter.human_approved ? (
                    <span className="text-xs text-green-600 font-medium">✓ Approved</span>
                  ) : (
                    <span className="text-xs text-yellow-600">Awaiting review</span>
                  )}
                </div>
                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
                  {coverLetter.content}
                </pre>
                {!coverLetter.human_approved && (
                  <form action={`/api/approve`} method="POST" className="mt-4">
                    <input type="hidden" name="type" value="cover_letter" />
                    <input type="hidden" name="id" value={coverLetter.id} />
                    <button
                      type="submit"
                      className="rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 transition-colors hover:bg-green-100"
                    >
                      ✓ Approve Cover Letter
                    </button>
                  </form>
                )}
              </section>
            )}

            {/* Application Pack */}
            {appPack && (
              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="mb-3 text-sm font-semibold text-gray-900">Application Package</h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Email Subject</p>
                    <p className="mt-1 rounded bg-gray-50 px-3 py-2 text-sm text-gray-900 font-mono select-all">
                      {appPack.email_subject}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Email Draft</p>
                    <pre className="mt-1 whitespace-pre-wrap rounded bg-gray-50 px-3 py-2 text-sm text-gray-900 font-sans leading-relaxed select-all">
                      {appPack.email_draft}
                    </pre>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
