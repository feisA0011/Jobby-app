import "server-only";
import { SQLiteAdapter } from "@ajcc/db";
import { join } from "node:path";

let adapter: SQLiteAdapter | null = null;

export async function getDb(): Promise<SQLiteAdapter> {
  if (!adapter) {
    const dbPath = process.env["DATABASE_PATH"] ?? join(process.cwd(), "data", "ajcc.sqlite");
    adapter = new SQLiteAdapter(dbPath);
    await adapter.initialize();
  }
  return adapter;
}
