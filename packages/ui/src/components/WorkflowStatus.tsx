import React from "react";
import { clsx } from "clsx";

export type StepStatus = "pending" | "running" | "completed" | "failed" | "skipped";

export interface WorkflowStep {
  name: string;
  label: string;
  status: StepStatus;
  error?: string;
}

export interface WorkflowStatusProps {
  steps: WorkflowStep[];
  className?: string;
}

const statusIcon: Record<StepStatus, React.ReactNode> = {
  pending: (
    <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-gray-300 bg-white text-xs text-gray-400">
      ○
    </span>
  ),
  running: (
    <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-indigo-400 bg-white">
      <svg className="h-3 w-3 animate-spin text-indigo-500" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </span>
  ),
  completed: (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-white text-xs">
      ✓
    </span>
  ),
  failed: (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold">
      ✕
    </span>
  ),
  skipped: (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-gray-500 text-xs">
      ↩
    </span>
  ),
};

export function WorkflowStatus({ steps, className }: WorkflowStatusProps) {
  return (
    <ol className={clsx("space-y-1", className)} aria-label="Workflow progress">
      {steps.map((step, i) => (
        <li key={step.name} className="flex items-center gap-3">
          {/* Connector line */}
          <div className="flex flex-col items-center">
            {statusIcon[step.status]}
            {i < steps.length - 1 && (
              <div
                className={clsx(
                  "mt-0.5 h-6 w-0.5",
                  step.status === "completed" ? "bg-green-400" : "bg-gray-200"
                )}
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className={clsx(
                "text-sm font-medium",
                step.status === "running" && "text-indigo-600",
                step.status === "completed" && "text-gray-900",
                step.status === "failed" && "text-red-600",
                step.status === "pending" && "text-gray-400",
                step.status === "skipped" && "text-gray-400 line-through"
              )}
            >
              {step.label}
            </p>
            {step.error && (
              <p className="mt-0.5 text-xs text-red-500">{step.error}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
