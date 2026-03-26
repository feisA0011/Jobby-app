import { z } from "zod";

export const ExperienceSchema = z.object({
  id: z.string(),
  company: z.string().min(1),
  title: z.string().min(1),
  start_date: z.string(), // ISO date string YYYY-MM
  end_date: z.string().nullable(), // null = present
  location: z.string().optional(),
  description: z.string(), // bullet points / prose
  highlights: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
});

export const EducationSchema = z.object({
  id: z.string(),
  institution: z.string().min(1),
  degree: z.string().min(1),
  field: z.string().optional(),
  start_date: z.string(),
  end_date: z.string().nullable(),
  gpa: z.string().optional(),
  honors: z.array(z.string()).default([]),
});

export const CertificationSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  issuer: z.string().min(1),
  date: z.string().optional(),
  url: z.string().url().optional(),
});

export const MasterCVSchema = z.object({
  id: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  version: z.number().int().min(1),
  full_name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  location: z.string().optional(),
  summary: z.string().min(1),
  experience: z.array(ExperienceSchema).min(0),
  education: z.array(EducationSchema).min(0),
  skills: z.array(z.string()).min(0),
  certifications: z.array(CertificationSchema).default([]),
  links: z.record(z.string(), z.string().url()).optional(),
});

export type MasterCV = z.infer<typeof MasterCVSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
