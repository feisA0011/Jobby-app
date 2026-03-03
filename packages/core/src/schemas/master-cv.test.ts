import { describe, it, expect } from "vitest";
import { MasterCVSchema, ExperienceSchema } from "./master-cv.js";

describe("MasterCVSchema", () => {
  const validCV = {
    id: "test-id-001",
    created_at: "2024-01-01T00:00:00.000Z",
    updated_at: "2024-01-01T00:00:00.000Z",
    version: 1,
    full_name: "Jane Doe",
    email: "jane@example.com",
    phone: "+1-555-0100",
    location: "San Francisco, CA",
    summary: "Senior software engineer with 8 years of experience.",
    experience: [],
    education: [],
    skills: ["TypeScript", "React", "Node.js"],
    certifications: [],
  };

  it("validates a complete, valid master CV", () => {
    const result = MasterCVSchema.safeParse(validCV);
    expect(result.success).toBe(true);
  });

  it("rejects missing required fields", () => {
    const { full_name: _, ...noName } = validCV;
    const result = MasterCVSchema.safeParse(noName);
    expect(result.success).toBe(false);
  });

  it("rejects invalid email format", () => {
    const result = MasterCVSchema.safeParse({ ...validCV, email: "not-an-email" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("email"))).toBe(true);
    }
  });

  it("allows optional phone and location to be absent", () => {
    const { phone: _, location: __, ...minimal } = validCV;
    const result = MasterCVSchema.safeParse(minimal);
    expect(result.success).toBe(true);
  });

  it("rejects empty full_name", () => {
    const result = MasterCVSchema.safeParse({ ...validCV, full_name: "" });
    expect(result.success).toBe(false);
  });
});

describe("ExperienceSchema", () => {
  const validExp = {
    id: "exp-001",
    company: "Acme Corp",
    title: "Senior Engineer",
    start_date: "2020-01",
    end_date: null,
    description: "Led development of core platform",
    highlights: ["Reduced latency by 40%", "Led team of 5 engineers"],
    technologies: ["TypeScript", "React", "PostgreSQL"],
  };

  it("validates a complete experience entry", () => {
    expect(ExperienceSchema.safeParse(validExp).success).toBe(true);
  });

  it("allows null end_date for current position", () => {
    const result = ExperienceSchema.safeParse({ ...validExp, end_date: null });
    expect(result.success).toBe(true);
  });

  it("defaults highlights and technologies to empty arrays", () => {
    const { highlights: _, technologies: __, ...noArrays } = validExp;
    const result = ExperienceSchema.safeParse(noArrays);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.highlights).toEqual([]);
      expect(result.data.technologies).toEqual([]);
    }
  });
});
