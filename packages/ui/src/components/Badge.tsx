import React from "react";
import { clsx } from "clsx";

export type BadgeColor = "gray" | "blue" | "green" | "yellow" | "red" | "purple" | "indigo";

export interface BadgeProps {
  color?: BadgeColor;
  children: React.ReactNode;
  className?: string;
}

const colorClasses: Record<BadgeColor, string> = {
  gray: "bg-gray-100 text-gray-700",
  blue: "bg-blue-100 text-blue-700",
  green: "bg-green-100 text-green-700",
  yellow: "bg-yellow-100 text-yellow-800",
  red: "bg-red-100 text-red-700",
  purple: "bg-purple-100 text-purple-700",
  indigo: "bg-indigo-100 text-indigo-700",
};

export function Badge({ color = "gray", children, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colorClasses[color],
        className
      )}
    >
      {children}
    </span>
  );
}

/** Score badge: green >= 70, yellow >= 50, red < 50 */
export function ScoreBadge({ score }: { score: number }) {
  const color: BadgeColor = score >= 70 ? "green" : score >= 50 ? "yellow" : "red";
  return <Badge color={color}>{score}% match</Badge>;
}
