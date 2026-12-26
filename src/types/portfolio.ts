export type EducationLevel = "school" | "intermediate" | "undergraduate" | "other";

export type SkillCategory =
  | "Programming Languages"
  | "Frontend Development"
  | "Backend Development"
  | "Databases"
  | "Developer Tools"
  | "Other Technical Skills";

export type ProjectStatus = "Completed" | "In Progress" | "Planned";

export type AchievementCategory =
  | "Academic Achievement"
  | "Technical Achievement"
  | "Hackathon"
  | "Workshop"
  | "Award"
  | "Participation Certificate";

export type CertificateFileType = "" | "image" | "pdf";

export interface Profile {
  id: number;
  full_name: string;
  headline: string;
  short_intro: string;
  profile_photo_url: string;
  about_who_i_am: string;
  about_education_summary: string;
  about_tech_interest: string;
  about_career_goals: string;
  about_passion: string;
  about_strengths: string[];
  location: string;
  email: string;
  github_url: string;
  phone: string;
  availability_label: string;
  updated_at: string;
}

export interface Education {
  id: string;
  level: EducationLevel;
  qualification: string;
  institution_name: string;
  board_or_university: string;
  branch_or_stream: string;
  passing_year: string;
  expected_graduation: string;
  first_year_result: string;
  second_year_result: string;
  marks_obtained: string;
  max_marks: string;
  percentage: string;
  cgpa: string;
  backlogs: string;
  grade_or_notes: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  proficiency_label: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  short_description: string;
  description: string;
  thumbnail_url: string;
  screenshots: string[];
  technologies: string[];
  github_url: string;
  live_demo_url: string;
  status: ProjectStatus;
  featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  title: string;
  category: AchievementCategory;
  issuer: string;
  event_date: string;
  description: string;
  certificate_url: string;
  certificate_file_type: CertificateFileType;
  certificate_file_name: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issue_date: string;
  credential_id: string;
  credential_url: string;
  description: string;
  certificate_url: string;
  certificate_file_type: CertificateFileType;
  certificate_file_name: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ResumeData {
  id: number;
  title: string;
  file_url: string;
  file_name: string;
  file_size_bytes: number;
  summary_note: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface PublicPortfolioData {
  profile: Profile;
  education: Education[];
  skills: Skill[];
  projects: Project[];
  achievements: Achievement[];
  certifications: Certification[];
  resume: ResumeData;
}

export interface DashboardStats {
  totalProjects: number;
  publishedProjects: number;
  totalAchievements: number;
  publishedAchievements: number;
  totalCertificates: number;
  publishedCertificates: number;
  totalSkills: number;
  publishedSkills: number;
  totalEducation: number;
  totalPublishedContent: number;
  unreadMessages: number;
  totalMessages: number;
  hasResume: boolean;
  storageMode: "supabase" | "sqlite";
}
