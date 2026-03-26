import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { MasterCVSchema } from "@ajcc/core";
import { getDb } from "@/lib/db";

const CreateCVSchema = z.object({
  full_name: z.string().min(1).max(200),
  email: z.string().email(),
  phone: z.string().max(50).optional(),
  location: z.string().max(200).optional(),
  summary: z.string().min(1).max(5000),
  skills: z.array(z.string().min(1)).default([]),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = CreateCVSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.issues }, { status: 422 });
  }

  const data = parsed.data;
  const now = new Date().toISOString();

  const db = await getDb();
  const existing = await db.getMasterCV();

  const cv = MasterCVSchema.parse({
    id: existing?.id ?? randomUUID(),
    created_at: existing?.created_at ?? now,
    updated_at: now,
    version: (existing?.version ?? 0) + 1,
    full_name: data.full_name,
    email: data.email,
    phone: data.phone,
    location: data.location,
    summary: data.summary,
    experience: existing?.experience ?? [],
    education: existing?.education ?? [],
    skills: data.skills,
    certifications: existing?.certifications ?? [],
  });

  try {
    await db.saveMasterCV(cv);
    return NextResponse.json({ id: cv.id, version: cv.version }, { status: 200 });
  } catch (err) {
    console.error("[API] Failed to save CV:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const db = await getDb();
    const cv = await db.getMasterCV();
    if (!cv) return NextResponse.json(null);
    // Never expose full CV in response — only safe fields
    return NextResponse.json({
      id: cv.id,
      full_name: cv.full_name,
      email: cv.email,
      version: cv.version,
      updated_at: cv.updated_at,
      skills_count: cv.skills.length,
      experience_count: cv.experience.length,
    });
  } catch (err) {
    console.error("[API] Failed to get CV:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
