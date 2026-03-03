import React from "react";
import { clsx } from "clsx";
import { Badge, ScoreBadge } from "./Badge.js";

export interface JobCardProps {
  title: string;
  company: string;
  location?: string;
  status: string;
  matchScore?: number;
  createdAt: string;
  onClick?: () => void;
  className?: string;
}

const statusColors: Record<string, "gray" | "blue" | "green" | "yellow" | "red"> = {
  ingested: "gray",
  analyzing: "blue",
  analyzed: "blue",
  optimizing: "purple" as never,
  ready: "green",
  applied: "indigo" as never,
  rejected: "red",
  offer: "green",
};

export function JobCard({
  title,
  company,
  location,
  status,
  matchScore,
  createdAt,
  onClick,
  className,
}: JobCardProps) {
  const date = new Date(createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
      className={clsx(
        "rounded-xl border border-gray-200 bg-white p-4 shadow-sm",
        "transition-shadow duration-150",
        onClick && "cursor-pointer hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-gray-900">{title}</h3>
          <p className="mt-0.5 truncate text-sm text-gray-600">{company}</p>
          {location && (
            <p className="mt-0.5 truncate text-xs text-gray-400">{location}</p>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Badge color={statusColors[status] ?? "gray"}>{status}</Badge>
          {matchScore !== undefined && <ScoreBadge score={matchScore} />}
        </div>
      </div>
      <p className="mt-3 text-xs text-gray-400">{date}</p>
    </div>
  );
}
