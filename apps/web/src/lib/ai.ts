import "server-only";
import { MockProvider, OpenAIProvider, createDefaultMockProvider } from "@ajcc/core";

let provider: MockProvider | OpenAIProvider | null = null;

export function getAIProvider(): MockProvider | OpenAIProvider {
  if (!provider) {
    const apiKey = process.env["OPENAI_API_KEY"];
    if (apiKey) {
      provider = new OpenAIProvider(apiKey, {
        model: process.env["OPENAI_MODEL"] ?? "gpt-4o-mini",
      });
    } else {
      console.warn("[AJCC] No OPENAI_API_KEY found — using MockProvider");
      provider = createDefaultMockProvider();
    }
  }
  return provider;
}
