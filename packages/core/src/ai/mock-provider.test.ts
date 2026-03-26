import { describe, it, expect, beforeEach } from "vitest";
import { z } from "zod";
import { MockProvider, createDefaultMockProvider } from "./mock-provider.js";
import { AIValidationError } from "./provider.js";

describe("MockProvider", () => {
  let provider: MockProvider;

  beforeEach(() => {
    provider = new MockProvider();
  });

  it("has the correct name", () => {
    expect(provider.name).toBe("MockProvider");
  });

  it("generates text with a response", async () => {
    const text = await provider.generateText("system", "What is 2+2?");
    expect(typeof text).toBe("string");
    expect(text.length).toBeGreaterThan(0);
  });

  it("returns a registered fixture when prompt matches keyword", async () => {
    const schema = z.object({ score: z.number() });
    provider.registerFixture("test_fixture", { score: 99 });

    const result = await provider.generateJson(
      "You are an analyzer. test_fixture keyword",
      "Analyze this",
      schema
    );
    expect(result.score).toBe(99);
  });

  it("generates valid mock data for a simple schema", async () => {
    const schema = z.object({
      name: z.string(),
      count: z.number(),
      active: z.boolean(),
    });

    const result = await provider.generateJson("system", "user", schema);
    expect(typeof result.name).toBe("string");
    expect(typeof result.count).toBe("number");
    expect(typeof result.active).toBe("boolean");
  });

  it("createDefaultMockProvider includes job_analyzer fixture", async () => {
    const mp = createDefaultMockProvider();
    const schema = z.object({
      required_skills: z.array(z.string()),
      match_score: z.number().min(0).max(100),
      seniority_level: z.enum(["intern", "junior", "mid", "senior", "staff", "principal", "executive"]),
      remote_policy: z.enum(["remote", "hybrid", "onsite", "unknown"]),
      preferred_skills: z.array(z.string()),
      key_responsibilities: z.array(z.string()),
      match_reasoning: z.string(),
      red_flags: z.array(z.string()),
    });

    const result = await mp.generateJson(
      "job_analyzer instructions",
      "Analyze this job",
      schema
    );
    expect(result.match_score).toBeGreaterThanOrEqual(0);
    expect(result.match_score).toBeLessThanOrEqual(100);
    expect(Array.isArray(result.required_skills)).toBe(true);
  });
});
