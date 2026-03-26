import { z } from "zod";
import {
  AIProvider,
  AIProviderError,
  AIValidationError,
  GenerateJsonOptions,
  GenerateTextOptions,
} from "./provider.js";

interface OpenAIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface OpenAIChoice {
  message: { content: string | null };
  finish_reason: string;
}

interface OpenAIResponse {
  choices: OpenAIChoice[];
}

/**
 * OpenAI provider using fetch (no SDK dependency for minimal footprint).
 * Secrets are never exposed to the client — this must only be used server-side.
 */
export class OpenAIProvider implements AIProvider {
  readonly name = "OpenAIProvider";
  private readonly model: string;
  private readonly baseUrl: string;

  constructor(
    private readonly apiKey: string,
    options: { model?: string; baseUrl?: string } = {}
  ) {
    if (!apiKey) throw new AIProviderError("OpenAI API key is required", "OpenAIProvider");
    this.model = options.model ?? "gpt-4o-mini";
    this.baseUrl = options.baseUrl ?? "https://api.openai.com/v1";
  }

  async generateJson<T>(
    systemPrompt: string,
    userPrompt: string,
    schema: z.ZodSchema<T>,
    options: GenerateJsonOptions = {}
  ): Promise<T> {
    const maxRetries = options.maxRetries ?? 1;

    const attempt = async (): Promise<T> => {
      const raw = await this.chat(
        [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `${userPrompt}\n\nRespond with valid JSON only. Do not include markdown fences.`,
          },
        ],
        options.temperature ?? 0.3
      );

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new AIProviderError(`Failed to parse JSON response: ${raw.slice(0, 200)}`, this.name);
      }

      const result = schema.safeParse(parsed);
      if (!result.success) {
        throw new AIValidationError(result.error.issues, raw);
      }
      return result.data;
    };

    try {
      return await attempt();
    } catch (err) {
      if (err instanceof AIValidationError && maxRetries > 0) {
        // Retry once with explicit format guidance
        return await attempt();
      }
      throw err;
    }
  }

  async generateText(
    systemPrompt: string,
    userPrompt: string,
    options: GenerateTextOptions = {}
  ): Promise<string> {
    return this.chat(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      options.temperature ?? 0.7,
      options.maxTokens
    );
  }

  private async chat(
    messages: OpenAIMessage[],
    temperature: number,
    maxTokens?: number
  ): Promise<string> {
    const body: Record<string, unknown> = {
      model: this.model,
      messages,
      temperature,
    };
    if (maxTokens !== undefined) body["max_tokens"] = maxTokens;

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new AIProviderError(
        `OpenAI API error ${response.status}: ${text.slice(0, 200)}`,
        this.name
      );
    }

    const data = (await response.json()) as OpenAIResponse;
    const content = data.choices[0]?.message?.content;
    if (!content) throw new AIProviderError("Empty response from OpenAI", this.name);
    return content;
  }
}

/** Factory — returns OpenAIProvider if API key exists, else throws */
export function createOpenAIProvider(options: { model?: string } = {}): OpenAIProvider {
  const key = process.env["OPENAI_API_KEY"];
  if (!key) throw new AIProviderError("OPENAI_API_KEY not set", "OpenAIProvider");
  return new OpenAIProvider(key, options);
}
