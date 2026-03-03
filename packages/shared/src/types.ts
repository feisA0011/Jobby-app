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

export type Profile = {
  userId: string;
  orgId: string;
  twitterUrl: string | null;
  updatedAt: string;
};
