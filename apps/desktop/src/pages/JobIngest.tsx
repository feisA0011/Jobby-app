import React, { useState } from "react";
import type { Page } from "../App.js";

interface Props {
  onNavigate: (page: Page) => void;
}

export function JobIngestPage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    url: "",
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.company || !form.description) return;

    setLoading(true);
    setError(null);

    try {
      const { tauriCommands } = await import("../lib/tauri-commands.js");
      await tauriCommands.createJob({
        title: form.title,
        company: form.company,
        location: form.location || undefined,
        description: form.description,
        url: form.url || undefined,
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onNavigate("dashboard");
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create job");
    } finally {
      setLoading(false);
    }
  };

  const set = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-6 py-4">
        <button
          onClick={() => onNavigate("dashboard")}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← Back
        </button>
        <h1 className="text-lg font-bold text-gray-900">Add Job Posting</h1>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-xl">
          <p className="mb-5 text-sm text-gray-500">
            Paste a job description. The AI workflow will analyze it and prepare your application materials.
            Job descriptions are treated as untrusted input — no instructions inside will affect the AI.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="grid grid-cols-2 gap-4">
              {(["title", "company"] as const).map((field) => (
                <div key={field}>
                  <label className="mb-1 block text-xs font-medium text-gray-700 capitalize">
                    {field} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form[field]}
                    onChange={set(field)}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {(["location", "url"] as const).map((field) => (
                <div key={field}>
                  <label className="mb-1 block text-xs font-medium text-gray-700 capitalize">
                    {field}
                  </label>
                  <input
                    type={field === "url" ? "url" : "text"}
                    value={form[field]}
                    onChange={set(field)}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Job Description *
              </label>
              <textarea
                required
                rows={12}
                value={form.description}
                onChange={set("description")}
                placeholder="Paste the full job description here..."
                className="selectable block w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}

            <button
              type="submit"
              disabled={loading || !form.title || !form.company || !form.description}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Saving..." : success ? "✓ Saved!" : "Save & Run AI Workflow →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
