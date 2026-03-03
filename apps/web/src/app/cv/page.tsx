"use client";

import { useState, useEffect } from "react";

interface MasterCV {
  id?: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  skills: string;
}

export default function CVPage() {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<MasterCV>({
    full_name: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
    skills: "",
  });

  const handleChange = (field: keyof MasterCV) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <a href="/" className="text-sm text-gray-500 hover:text-gray-700">← Dashboard</a>
          <h1 className="text-xl font-bold text-gray-900">Master CV</h1>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-4 rounded-lg bg-indigo-50 px-4 py-3 text-sm text-indigo-700">
          <strong>Your Master CV</strong> is the source of truth. The AI will only use skills and
          experience listed here — it will never hallucinate or add fake experience.
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {(["full_name", "email", "phone", "location"] as const).map((field) => (
              <div key={field}>
                <label htmlFor={field} className="mb-1.5 block text-sm font-medium text-gray-700 capitalize">
                  {field.replace("_", " ")}
                  {(field === "full_name" || field === "email") && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
                </label>
                <input
                  id={field}
                  type={field === "email" ? "email" : "text"}
                  required={field === "full_name" || field === "email"}
                  value={form[field]}
                  onChange={handleChange(field)}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="summary" className="mb-1.5 block text-sm font-medium text-gray-700">
              Professional Summary <span className="text-red-500">*</span>
            </label>
            <textarea
              id="summary"
              required
              rows={4}
              value={form.summary}
              onChange={handleChange("summary")}
              placeholder="Experienced software engineer with 8 years building..."
              className="block w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label htmlFor="skills" className="mb-1.5 block text-sm font-medium text-gray-700">
              Skills <span className="text-xs text-gray-500">(comma-separated)</span>
            </label>
            <textarea
              id="skills"
              rows={3}
              value={form.skills}
              onChange={handleChange("skills")}
              placeholder="TypeScript, React, Node.js, PostgreSQL, AWS, Docker, GraphQL"
              className="block w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : saved ? "✓ Saved!" : "Save Master CV"}
          </button>
        </form>
      </main>
    </div>
  );
}
