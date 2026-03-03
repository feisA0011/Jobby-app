import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { createWorkflowEngine } from "@/lib/workflow";

const StartWorkflowSchema = z.object({
  jobId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  let body: unknown;

  // Support both JSON and form data
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
  } else if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await request.formData();
    body = { jobId: formData.get("jobId") };
  } else {
    return NextResponse.json({ error: "Unsupported content type" }, { status: 415 });
  }

  const parsed = StartWorkflowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const { jobId } = parsed.data;

  try {
    const db = await getDb();

    const job = await db.getJob(jobId);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const masterCv = await db.getMasterCV();
    if (!masterCv) {
      return NextResponse.json(
        { error: "No Master CV found. Please set up your CV first." },
        { status: 400 }
      );
    }

    // Run workflow asynchronously — return immediately with run ID
    const engine = await createWorkflowEngine();
    const runPromise = engine.run(job, masterCv);

    // Fire-and-forget with error logging
    runPromise.catch((err) => {
      console.error(`[Workflow] Run failed for job ${jobId}:`, err);
    });

    // Wait briefly to get the run ID
    // In production, use a job queue (BullMQ, etc.)
    const run = await Promise.race([
      runPromise.then((r) => ({ id: r.id, status: r.status })),
      new Promise<{ id: string; status: string }>((resolve) =>
        setTimeout(() => resolve({ id: "pending", status: "running" }), 100)
      ),
    ]);

    // Redirect to job page on form submission
    if (contentType.includes("application/x-www-form-urlencoded")) {
      return NextResponse.redirect(new URL(`/jobs/${jobId}`, request.url), 303);
    }

    return NextResponse.json({ workflowRunId: run.id, status: run.status }, { status: 202 });
  } catch (err) {
    console.error("[API] Workflow error:", err);
    return NextResponse.json({ error: "Failed to start workflow" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const runId = searchParams.get("runId");
  const jobId = searchParams.get("jobId");

  try {
    const db = await getDb();

    if (runId) {
      const run = await db.getWorkflowRun(runId);
      if (!run) return NextResponse.json({ error: "Not found" }, { status: 404 });
      const events = await db.getWorkflowEvents(runId);
      return NextResponse.json({ run, events });
    }

    if (jobId) {
      const run = await db.getLatestWorkflowRun(jobId);
      return NextResponse.json({ run });
    }

    return NextResponse.json({ error: "runId or jobId required" }, { status: 400 });
  } catch (err) {
    console.error("[API] Workflow GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
