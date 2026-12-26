import type {
  AchievementCategory,
  EducationLevel,
  ProjectStatus,
  SkillCategory,
} from "@/types/portfolio";

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  "Programming Languages",
  "Frontend Development",
  "Backend Development",
  "Databases",
  "Developer Tools",
  "Other Technical Skills",
] as const;

export const ACHIEVEMENT_CATEGORIES: readonly AchievementCategory[] = [
  "Academic Achievement",
  "Technical Achievement",
  "Hackathon",
  "Workshop",
  "Award",
  "Participation Certificate",
] as const;

export const PROJECT_STATUSES: readonly ProjectStatus[] = [
  "Completed",
  "In Progress",
  "Planned",
] as const;

export const EDUCATION_LEVELS: readonly { value: EducationLevel; label: string }[] = [
  { value: "undergraduate", label: "Undergraduate (Degree)" },
  { value: "intermediate", label: "Intermediate (11th & 12th)" },
  { value: "school", label: "School (10th Class / SSC)" },
  { value: "other", label: "Other Qualification" },
] as const;

export const PROFICIENCY_LABELS = [
  "Beginner",
  "Elementary",
  "Intermediate",
  "Proficient",
  "Advanced",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const ALLOWED_PDF_MIME_TYPES = ["application/pdf"] as const;

export const DEFAULT_PROFILE_PHOTO = "/images/profile-placeholder.svg";

export const SEED_PROFILE = {
  id: 1,
  full_name: "Kandukuri Bhargavi",
  headline: "Computer Science Student | Aspiring Software Developer",
  short_intro:
    "Dedicated Computer Science undergraduate at Hyderabad Institute of Technology and Management, passionate about crafting thoughtful software, strengthening problem-solving foundations, and turning ideas into dependable digital experiences.",
  profile_photo_url: DEFAULT_PROFILE_PHOTO,
  about_who_i_am:
    "I am Kandukuri Bhargavi, an ambitious Computer Science student driven by curiosity, consistency, and a love for building clean, meaningful software.",
  about_education_summary:
    "Currently pursuing my undergraduate degree in Computer Science at Hyderabad Institute of Technology and Management (Expected Graduation: 2028) with a 6.99 CGPA and 0 backlogs. Previously completed Intermediate at Narayana Junior College (79.1%) and 10th Class (SSC) at Netaji High School (94.17%).",
  about_tech_interest:
    "I enjoy exploring software engineering fundamentals, full-stack web development, structured problem solving, and intuitive user interface design.",
  about_career_goals:
    "My goal is to grow into a versatile software developer who builds reliable, scalable, and user-centered applications while continuously sharpening my technical depth.",
  about_passion:
    "I believe in steady, hands-on learning — reading, experimenting, building small solutions into polished projects, and learning something new every week.",
  about_strengths: [
    "Consistent Learner",
    "Analytical Problem Solving",
    "Attention to Detail",
    "Team Collaboration",
    "Adaptability",
    "Professional Communication",
  ],
  location: "Hyderabad, India",
  email: "",
  github_url: "",
  phone: "",
  availability_label: "Open to Internships & Collaborations",
};

export const SEED_EDUCATION = [
  {
    level: "undergraduate" as EducationLevel,
    qualification: "Undergraduate Degree",
    institution_name: "Hyderabad Institute of Technology and Management",
    board_or_university: "",
    branch_or_stream: "Computer Science",
    passing_year: "",
    expected_graduation: "2028",
    first_year_result: "",
    second_year_result: "",
    marks_obtained: "",
    max_marks: "",
    percentage: "",
    cgpa: "6.99",
    backlogs: "0",
    grade_or_notes: "",
    sort_order: 1,
    is_published: true,
  },
  {
    level: "intermediate" as EducationLevel,
    qualification: "Intermediate",
    institution_name: "Narayana Junior College",
    board_or_university: "",
    branch_or_stream: "",
    passing_year: "2024",
    expected_graduation: "",
    first_year_result: "",
    second_year_result: "",
    marks_obtained: "791",
    max_marks: "1000",
    percentage: "79.1%",
    cgpa: "",
    backlogs: "",
    grade_or_notes: "",
    sort_order: 2,
    is_published: true,
  },
  {
    level: "school" as EducationLevel,
    qualification: "10th Class (SSC)",
    institution_name: "Netaji High School",
    board_or_university: "",
    branch_or_stream: "",
    passing_year: "2022",
    expected_graduation: "",
    first_year_result: "",
    second_year_result: "",
    marks_obtained: "565",
    max_marks: "600",
    percentage: "94.17%",
    cgpa: "",
    backlogs: "",
    grade_or_notes: "",
    sort_order: 3,
    is_published: true,
  },
];

export const SEED_RESUME = {
  id: 1,
  title: "Kandukuri Bhargavi — Resume",
  file_url: "",
  file_name: "",
  file_size_bytes: 0,
  summary_note:
    "Upload your latest PDF resume from the Admin Dashboard to enable instant preview and download.",
};
