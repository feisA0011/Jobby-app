import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { hashString } from "@ajcc/core";
import { JobSchema } from "@ajcc/core";
import { z } from "zod";
import { getDb } from "@/lib/db";

const CreateJobSchema = z.object({
  title: z.string().min(1).max(200),
  company: z.string().min(1).max(200),
  location: z.string().max(200).optional(),
  url: z.string().url().optional().or(z.literal("")),
  description: z.string().min(10).max(50_000),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = CreateJobSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const now = new Date().toISOString();
  const id = randomUUID();

  const job = JobSchema.parse({
    id,
    created_at: now,
    updated_at: now,
    version: 1,
    title: data.title,
    company: data.company,
    location: data.location ?? undefined,
    description: data.description,
    url: data.url && data.url.length > 0 ? data.url : undefined,
    source: "manual" as const,
    status: "ingested" as const,
    input_hash: hashString(data.description),
  });

  try {
    const db = await getDb();
    await db.createJob(job);
    return NextResponse.json({ id: job.id }, { status: 201 });
  } catch (err) {
    console.error("[API] Failed to create job:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const db = await getDb();
    const jobs = await db.listJobs();
    return NextResponse.json(jobs);
  } catch (err) {
    console.error("[API] Failed to list jobs:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
