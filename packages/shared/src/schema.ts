import { z } from "zod";

export const jobMatchSchema = z.object({
  id: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  score: z.number().min(0).max(100),
  tags: z.array(z.string()),
  orgId: z.string()
});

export const applyListItemSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  orgId: z.string(),
  createdAt: z.string()
});

export const orgSchema = z.object({
  id: z.string(),
  name: z.string()
});

export const profileSchema = z.object({
  userId: z.string(),
  orgId: z.string(),
  twitterUrl: z.string().url().nullable(),
  updatedAt: z.string()
});

export const updateProfileSchema = z.object({
  twitterUrl: z.string().url().nullable()
});
