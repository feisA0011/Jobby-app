import React, { createContext, useContext, useMemo, useState } from "react";
import type { ApplyListItem, JobMatch } from "@jobby/shared";

const demoMatches: JobMatch[] = [
  {
    id: "job-1",
    title: "Product Designer",
    company: "Copenhagen Cloud",
    location: "København",
    score: 92,
    tags: ["UX", "Figma", "Remote"],
    orgId: ""
  },
  {
    id: "job-2",
    title: "Full-stack Engineer",
    company: "Nordic Orbital",
    location: "Aarhus",
    score: 87,
    tags: ["TypeScript", "Postgres", "n8n"],
    orgId: ""
  }
];

type StoreState = {
  matches: JobMatch[];
  applyList: ApplyListItem[];
  addToApplyList: (job: JobMatch, orgId: string) => void;
};

const StoreContext = createContext<StoreState | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [applyList, setApplyList] = useState<ApplyListItem[]>([]);

  const addToApplyList = (job: JobMatch, orgId: string) => {
    setApplyList((prev) => [
      ...prev,
      {
        id: `apply-${job.id}-${prev.length}`,
        jobId: job.id,
        orgId,
        createdAt: new Date().toISOString()
      }
    ]);
  };

  const value = useMemo(
    () => ({
      matches: demoMatches,
      applyList,
      addToApplyList
    }),
    [applyList]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("StoreProvider missing");
  }
  return ctx;
};
