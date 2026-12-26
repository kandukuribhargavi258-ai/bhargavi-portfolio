import { z } from "zod";
import type {
  AchievementCategory,
  ProjectStatus,
  SkillCategory,
} from "@/types/portfolio";
import {
  ACHIEVEMENT_CATEGORIES,
  PROJECT_STATUSES,
  SKILL_CATEGORIES,
} from "./constants";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid http:// or https:// URL" }
  )
  .default("");

const optionalEmail = z
  .string()
  .trim()
  .refine((val) => !val || z.string().email().safeParse(val).success, {
    message: "Please enter a valid email address",
  })
  .default("");

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Name is required").max(120),
  headline: z.string().trim().min(2, "Headline is required").max(180),
  short_intro: z.string().trim().max(600).default(""),
  profile_photo_url: optionalUrl,
  about_who_i_am: z.string().trim().max(2000).default(""),
  about_education_summary: z.string().trim().max(2000).default(""),
  about_tech_interest: z.string().trim().max(2000).default(""),
  about_career_goals: z.string().trim().max(2000).default(""),
  about_passion: z.string().trim().max(2000).default(""),
  about_strengths: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  location: z.string().trim().max(120).default(""),
  email: optionalEmail,
  github_url: optionalUrl,
  phone: z.string().trim().max(30).default(""),
  availability_label: z.string().trim().max(120).default(""),
});

export const educationSchema = z.object({
  level: z.enum(["school", "intermediate", "undergraduate", "other"]),
  qualification: z.string().trim().min(2, "Qualification is required").max(160),
  institution_name: z.string().trim().min(2, "Institution name is required").max(220),
  board_or_university: z.string().trim().max(160).default(""),
  branch_or_stream: z.string().trim().max(160).default(""),
  passing_year: z.string().trim().max(20).default(""),
  expected_graduation: z.string().trim().max(20).default(""),
  first_year_result: z.string().trim().max(120).default(""),
  second_year_result: z.string().trim().max(120).default(""),
  marks_obtained: z.string().trim().max(40).default(""),
  max_marks: z.string().trim().max(40).default(""),
  percentage: z.string().trim().max(30).default(""),
  cgpa: z.string().trim().max(20).default(""),
  backlogs: z.string().trim().max(20).default(""),
  grade_or_notes: z.string().trim().max(500).default(""),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required").max(100),
  category: z.enum(SKILL_CATEGORIES as unknown as [SkillCategory, ...SkillCategory[]]),
  proficiency: z.coerce.number().int().min(0).max(100).default(50),
  proficiency_label: z.string().trim().max(40).default("Intermediate"),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Project title is required").max(160),
  short_description: z.string().trim().max(260).default(""),
  description: z.string().trim().min(5, "Description is required").max(4000),
  thumbnail_url: optionalUrl,
  screenshots: z.array(optionalUrl).max(12).default([]),
  technologies: z.array(z.string().trim().min(1).max(60)).max(24).default([]),
  github_url: optionalUrl,
  live_demo_url: optionalUrl,
  status: z.enum(PROJECT_STATUSES as unknown as [ProjectStatus, ...ProjectStatus[]]).default("In Progress"),
  featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const achievementSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(180),
  category: z.enum(ACHIEVEMENT_CATEGORIES as unknown as [AchievementCategory, ...AchievementCategory[]]),
  issuer: z.string().trim().max(160).default(""),
  event_date: z.string().trim().max(40).default(""),
  description: z.string().trim().max(2000).default(""),
  certificate_url: optionalUrl,
  certificate_file_type: z.enum(["", "image", "pdf"]).default(""),
  certificate_file_name: z.string().trim().max(240).default(""),
  is_published: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const certificationSchema = z.object({
  title: z.string().trim().min(2, "Certification title is required").max(180),
  issuer: z.string().trim().max(160).default(""),
  issue_date: z.string().trim().max(40).default(""),
  credential_id: z.string().trim().max(120).default(""),
  credential_url: optionalUrl,
  description: z.string().trim().max(2000).default(""),
  certificate_url: optionalUrl,
  certificate_file_type: z.enum(["", "image", "pdf"]).default(""),
  certificate_file_name: z.string().trim().max(240).default(""),
  is_published: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const resumeSchema = z.object({
  title: z.string().trim().min(2).max(160).default("Kandukuri Bhargavi — Resume"),
  file_url: optionalUrl,
  file_name: z.string().trim().max(240).default(""),
  file_size_bytes: z.coerce.number().int().min(0).default(0),
  summary_note: z.string().trim().max(500).default(""),
});

export const contactMessageSchema = z.object({
  sender_name: z.string().trim().min(2, "Please enter your name").max(120),
  sender_email: z.string().trim().email("Please enter a valid email address").max(180),
  subject: z.string().trim().max(180).default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please write a message of at least 10 characters")
    .max(3000),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
