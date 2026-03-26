import { z } from "zod";

export interface GenerateJsonOptions {
  maxRetries?: number;
  temperature?: number;
}

export interface GenerateTextOptions {
  temperature?: number;
  maxTokens?: number;
}

/**
 * Core AI provider interface. All providers must implement this.
 * JSON outputs are validated with Zod — validation failure triggers one retry,
 * then surfaces a structured error.
 */
export interface AIProvider {
  readonly name: string;
  generateJson<T>(
    systemPrompt: string,
    userPrompt: string,
    schema: z.ZodSchema<T>,
    options?: GenerateJsonOptions
  ): Promise<T>;
  generateText(
    systemPrompt: string,
    userPrompt: string,
    options?: GenerateTextOptions
  ): Promise<string>;
}

export class AIValidationError extends Error {
  constructor(
    public readonly issues: z.ZodIssue[],
    public readonly rawOutput: string
  ) {
    super(`AI output failed schema validation: ${issues.map((i) => i.message).join(", ")}`);
    this.name = "AIValidationError";
  }
}

export class AIProviderError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = "AIProviderError";
  }
}
