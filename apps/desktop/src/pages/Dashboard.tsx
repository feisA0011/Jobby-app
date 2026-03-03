import React, { useState, useEffect } from "react";
import type { Page } from "../App.js";
import type { Job } from "@ajcc/core";

interface Props {
  onNavigate: (page: Page) => void;
}

const statusColors: Record<string, string> = {
  ingested: "bg-gray-100 text-gray-700",
  analyzed: "bg-blue-100 text-blue-700",
  ready: "bg-green-100 text-green-700",
  applied: "bg-indigo-100 text-indigo-700",
  rejected: "bg-red-100 text-red-700",
  offer: "bg-emerald-100 text-emerald-700",
};

export function DashboardPage({ onNavigate }: Props) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { tauriCommands } = await import("../lib/tauri-commands.js");
        const list = await tauriCommands.listJobs();
        setJobs(list);
      } catch {
        // Not in Tauri context — show empty state
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const stats = {
    total: jobs.length,
    ready: jobs.filter((j) => j.status === "ready").length,
    applied: jobs.filter((j) => j.status === "applied").length,
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
        <h1 className="text-lg font-bold text-gray-900">Dashboard</h1>
        <button
          onClick={() => onNavigate("jobs")}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          + Add Job
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        {/* Stats */}
        <div className="mb-6 grid grid-cols-3 gap-4">
          {[
            { label: "Total Jobs", value: stats.total },
            { label: "Ready to Apply", value: stats.ready },
            { label: "Applied", value: stats.applied },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Jobs list */}
        <div>
          <h2 className="mb-3 text-sm font-semibold text-gray-900">Recent Jobs</h2>
          {loading ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : jobs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
              <p className="text-sm text-gray-500">No jobs yet.</p>
              <button
                onClick={() => onNavigate("jobs")}
                className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                Add your first job →
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">{job.title}</p>
                    <p className="truncate text-xs text-gray-500">{job.company}</p>
                  </div>
                  <span
                    className={`ml-3 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      statusColors[job.status] ?? "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
