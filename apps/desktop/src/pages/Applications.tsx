import React from "react";
import type { Page } from "../App.js";

interface Props {
  onNavigate: (page: Page) => void;
}

export function ApplicationsPage({ onNavigate }: Props) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-6 py-4">
        <button
          onClick={() => onNavigate("dashboard")}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← Back
        </button>
        <h1 className="text-lg font-bold text-gray-900">Applications</h1>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-sm text-gray-500">
            Applications tracking will appear here once you&apos;ve submitted through the workflow.
          </p>
          <p className="mt-2 text-xs text-gray-400">
            Human-confirmed apply only. No automatic submissions.
          </p>
        </div>
      </div>
    </div>
  );
}
