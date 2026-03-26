import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const ApproveSchema = z.object({
  type: z.enum(["cover_letter", "application_pack"]),
  id: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  let body: unknown;

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await request.formData();
    body = { type: formData.get("type"), id: formData.get("id") };
  } else {
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
  }

  const parsed = ApproveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 422 });
  }

  const { type, id } = parsed.data;

  try {
    const db = await getDb();

    if (type === "cover_letter") {
      const cl = await db.getApplication(id); // Will fail gracefully if not found
      await db.approveCoverLetter(id);
    } else {
      await db.approveApplicationPack(id);
    }

    // Redirect back on form submission
    const referer = request.headers.get("referer");
    if (referer && contentType.includes("application/x-www-form-urlencoded")) {
      return NextResponse.redirect(referer, 303);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API] Approve error:", err);
    return NextResponse.json({ error: "Failed to approve" }, { status: 500 });
  }
}
