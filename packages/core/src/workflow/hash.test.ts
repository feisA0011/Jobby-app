import { describe, it, expect } from "vitest";
import { hashString, hashInput } from "./hash.js";

describe("hashString", () => {
  it("produces a 64-character hex string", () => {
    const hash = hashString("hello world");
    expect(hash).toHaveLength(64);
    expect(/^[0-9a-f]+$/.test(hash)).toBe(true);
  });

  it("is deterministic", () => {
    const h1 = hashString("test input");
    const h2 = hashString("test input");
    expect(h1).toBe(h2);
  });

  it("produces different hashes for different inputs", () => {
    expect(hashString("input A")).not.toBe(hashString("input B"));
  });

  it("is sensitive to whitespace", () => {
    expect(hashString("hello")).not.toBe(hashString("hello "));
  });
});

describe("hashInput", () => {
  it("hashes a JSON-serializable object", () => {
    const hash = hashInput({ foo: "bar", count: 42 });
    expect(hash).toHaveLength(64);
  });

  it("produces different hashes for different objects", () => {
    const h1 = hashInput({ job_id: "job-001", version: 1 });
    const h2 = hashInput({ job_id: "job-002", version: 1 });
    expect(h1).not.toBe(h2);
  });
});
