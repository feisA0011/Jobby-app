import { z } from "zod";
import {
  AIProvider,
  AIValidationError,
  GenerateJsonOptions,
  GenerateTextOptions,
} from "./provider.js";

/**
 * MockProvider — deterministic, zero-API-key provider for testing and dev.
 * Returns preset outputs that conform to the provided schema.
 */
export class MockProvider implements AIProvider {
  readonly name = "MockProvider";

  private fixtures: Map<string, unknown> = new Map();

  /** Register a fixture for a specific prompt keyword */
  registerFixture(keyword: string, value: unknown): void {
    this.fixtures.set(keyword, value);
  }

  async generateJson<T>(
    systemPrompt: string,
    userPrompt: string,
    schema: z.ZodSchema<T>,
    options: GenerateJsonOptions = {}
  ): Promise<T> {
    // Find matching fixture by keyword in either prompt
    for (const [keyword, value] of this.fixtures) {
      if (systemPrompt.includes(keyword) || userPrompt.includes(keyword)) {
        const parsed = schema.safeParse(value);
        if (parsed.success) return parsed.data;
      }
    }

    // Generate a default mock from schema shape
    const mockValue = this.generateMockFromSchema(schema);
    const parsed = schema.safeParse(mockValue);

    if (!parsed.success) {
      if (options.maxRetries !== 0) {
        // One retry with a plain empty object (catches schemas with all-optional fields)
        const retryParsed = schema.safeParse({});
        if (retryParsed.success) return retryParsed.data;
      }
      throw new AIValidationError(parsed.error.issues, JSON.stringify(mockValue));
    }

    return parsed.data;
  }

  async generateText(
    _systemPrompt: string,
    userPrompt: string,
    _options: GenerateTextOptions = {}
  ): Promise<string> {
    return `[MockProvider] Response to: ${userPrompt.slice(0, 100)}`;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private generateMockFromSchema(schema: z.ZodSchema<unknown>): unknown {
    const def = (schema as z.ZodType<unknown>)._def as Record<string, unknown> & { typeName?: string };

    if (!def?.typeName) return {};

    switch (def.typeName) {
      case "ZodString":
        return "mock-string";
      case "ZodNumber":
        return 42;
      case "ZodBoolean":
        return false;
      case "ZodArray":
        return [];
      case "ZodNull":
        return null;
      case "ZodUndefined":
        return undefined;
      case "ZodOptional":
      case "ZodNullable":
        // For optional/nullable fields return undefined — Zod will strip them
        return undefined;
      case "ZodDefault": {
        // Return the inner type's mock — Zod will apply the default if needed
        const inner = def["innerType"] as z.ZodTypeAny | undefined;
        return inner ? this.generateMockFromSchema(inner) : undefined;
      }
      case "ZodEnum": {
        const values = def["values"] as string[] | undefined;
        return values?.[0] ?? "unknown";
      }
      case "ZodNativeEnum": {
        const enumVals = def["values"] as Record<string, unknown> | undefined;
        return enumVals ? Object.values(enumVals)[0] : "unknown";
      }
      case "ZodObject": {
        const shapeFn = def["shape"] as (() => Record<string, z.ZodTypeAny>) | undefined;
        if (!shapeFn) return {};
        const shape = shapeFn();
        const result: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(shape)) {
          const mock = this.generateMockFromSchema(value as z.ZodTypeAny);
          // Only set the field if it's not undefined — undefined keys cause issues
          if (mock !== undefined) result[key] = mock;
        }
        return result;
      }
      case "ZodRecord":
        return {};
      case "ZodUnion":
      case "ZodDiscriminatedUnion": {
        const options = def["options"] as z.ZodTypeAny[] | undefined;
        return options?.[0] ? this.generateMockFromSchema(options[0]) : {};
      }
      case "ZodLiteral":
        return def["value"];
      case "ZodDate":
        return new Date().toISOString();
      case "ZodAny":
      case "ZodUnknown":
        return {};
      default:
        return {};
    }
  }
}

/** Pre-configured mock provider with realistic job application fixtures.
 *  Keywords match text that appears in the loaded prompt files.
 */
export function createDefaultMockProvider(): MockProvider {
  const provider = new MockProvider();

  // Matches job_analyzer/v1.md SYSTEM: "expert technical recruiter"
  provider.registerFixture("technical recruiter", {
    required_skills: ["TypeScript", "React", "Node.js"],
    preferred_skills: ["GraphQL", "AWS", "Docker"],
    key_responsibilities: [
      "Build and maintain frontend applications",
      "Collaborate with cross-functional teams",
      "Write clean, testable code",
    ],
    seniority_level: "senior",
    remote_policy: "hybrid",
    match_score: 82,
    match_reasoning:
      "Strong match on core TypeScript and React requirements. Experience with Node.js is a plus.",
    red_flags: [],
    salary_range: { min: 130000, max: 170000, currency: "USD" },
  });

  // Matches cv_optimizer/v1.md SYSTEM: "CV optimization expert"
  provider.registerFixture("CV optimization expert", {
    tailored_summary:
      "Senior software engineer with 8+ years building scalable TypeScript/React applications.",
    highlighted_skills: ["TypeScript", "React", "Node.js", "System Design"],
    reordered_experience_ids: [],
    tailored_highlights: {},
    optimization_notes: "Emphasized TypeScript expertise and React component architecture.",
  });

  // Matches cover_letter/v1.md SYSTEM: "expert cover letter writer"
  provider.registerFixture("cover letter writer", {
    content: `Shipping production code that thousands rely on is what drives me — and your team's focus on TypeScript-first architecture aligns exactly with how I build.

Over the past 8 years I've led frontend initiatives at companies ranging from seed-stage startups to Series C scale-ups, shipping React applications used by over 200K users. I'm particularly proud of a recent project where I reduced our core bundle size by 40% while migrating to a strictly-typed GraphQL layer — directly improving Lighthouse performance scores from 61 to 94.

I'd love to discuss how this experience can help your team ship faster, with fewer regressions.`,
    tone: "professional",
    word_count: 87,
  });

  // Matches packager/v1.md SYSTEM: "job application coordinator"
  provider.registerFixture("application coordinator", {
    email_subject: "Application for Senior Software Engineer Position",
    email_draft:
      "Please find attached my CV and cover letter for the Senior Software Engineer role. I'm excited about the team's work and believe my TypeScript and React background would be a strong fit. I look forward to hearing from you.",
  });

  return provider;
}
