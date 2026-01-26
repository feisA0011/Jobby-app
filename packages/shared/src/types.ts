export type JobMatch = {
  id: string;
  title: string;
  company: string;
  location: string;
  score: number;
  tags: string[];
  orgId: string;
};

export type ApplyListItem = {
  id: string;
  jobId: string;
  orgId: string;
  createdAt: string;
};
