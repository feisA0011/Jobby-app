import { createHash } from "node:crypto";

/** Compute SHA-256 hex digest of any JSON-serializable value */
export function hashInput(value: unknown): string {
  const json = JSON.stringify(value, Object.keys(value as object).sort());
  return createHash("sha256").update(json).digest("hex");
}

/** Compute SHA-256 of a plain string */
export function hashString(str: string): string {
  return createHash("sha256").update(str, "utf8").digest("hex");
}
