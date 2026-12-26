import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import { SEED_EDUCATION, SEED_PROFILE, SEED_RESUME } from "@/lib/constants";
import type {
  Achievement,
  AdminUser,
  Certification,
  ContactMessage,
  DashboardStats,
  Education,
  Profile,
  Project,
  PublicPortfolioData,
  ResumeData,
  Skill,
} from "@/types/portfolio";

let dbInstance: DatabaseSyncType | null = null;

function loadSqliteCtor(): typeof import("node:sqlite").DatabaseSync {
  const req = createRequire(import.meta.url);
  const mod = req("node:sqlite") as typeof import("node:sqlite");
  return mod.DatabaseSync;
}

function getDbPath(): string {
  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  return path.join(dataDir, "portfolio.db");
}

function nowIso(): string {
  return new Date().toISOString();
}

function parseJsonArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function boolToInt(val: boolean): number {
  return val ? 1 : 0;
}

function intToBool(val: unknown): boolean {
  return val === 1 || val === true || val === "1" || val === "true";
}

function getDb(): DatabaseSyncType {
  if (dbInstance) return dbInstance;

  const DatabaseSync = loadSqliteCtor();
  const db = new DatabaseSync(getDbPath());
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name TEXT NOT NULL DEFAULT 'Kandukuri Bhargavi',
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      full_name TEXT NOT NULL,
      headline TEXT NOT NULL,
      short_intro TEXT NOT NULL DEFAULT '',
      profile_photo_url TEXT NOT NULL DEFAULT '',
      about_who_i_am TEXT NOT NULL DEFAULT '',
      about_education_summary TEXT NOT NULL DEFAULT '',
      about_tech_interest TEXT NOT NULL DEFAULT '',
      about_career_goals TEXT NOT NULL DEFAULT '',
      about_passion TEXT NOT NULL DEFAULT '',
      about_strengths TEXT NOT NULL DEFAULT '[]',
      location TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      github_url TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      availability_label TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS education (
      id TEXT PRIMARY KEY,
      level TEXT NOT NULL CHECK (level IN ('school', 'intermediate', 'undergraduate', 'other')),
      qualification TEXT NOT NULL,
      institution_name TEXT NOT NULL,
      board_or_university TEXT NOT NULL DEFAULT '',
      branch_or_stream TEXT NOT NULL DEFAULT '',
      passing_year TEXT NOT NULL DEFAULT '',
      expected_graduation TEXT NOT NULL DEFAULT '',
      first_year_result TEXT NOT NULL DEFAULT '',
      second_year_result TEXT NOT NULL DEFAULT '',
      marks_obtained TEXT NOT NULL DEFAULT '',
      max_marks TEXT NOT NULL DEFAULT '',
      percentage TEXT NOT NULL DEFAULT '',
      cgpa TEXT NOT NULL DEFAULT '',
      backlogs TEXT NOT NULL DEFAULT '',
      grade_or_notes TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      proficiency INTEGER NOT NULL DEFAULT 50 CHECK (proficiency >= 0 AND proficiency <= 100),
      proficiency_label TEXT NOT NULL DEFAULT 'Intermediate',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      short_description TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL,
      thumbnail_url TEXT NOT NULL DEFAULT '',
      screenshots TEXT NOT NULL DEFAULT '[]',
      technologies TEXT NOT NULL DEFAULT '[]',
      github_url TEXT NOT NULL DEFAULT '',
      live_demo_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'In Progress',
      featured INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      issuer TEXT NOT NULL DEFAULT '',
      event_date TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      certificate_url TEXT NOT NULL DEFAULT '',
      certificate_file_type TEXT NOT NULL DEFAULT '',
      certificate_file_name TEXT NOT NULL DEFAULT '',
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS certifications (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      issuer TEXT NOT NULL DEFAULT '',
      issue_date TEXT NOT NULL DEFAULT '',
      credential_id TEXT NOT NULL DEFAULT '',
      credential_url TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      certificate_url TEXT NOT NULL DEFAULT '',
      certificate_file_type TEXT NOT NULL DEFAULT '',
      certificate_file_name TEXT NOT NULL DEFAULT '',
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS resume (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      title TEXT NOT NULL,
      file_url TEXT NOT NULL DEFAULT '',
      file_name TEXT NOT NULL DEFAULT '',
      file_size_bytes INTEGER NOT NULL DEFAULT 0,
      summary_note TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  // Idempotent seed: profile
  const existingProfile = db.prepare("SELECT id FROM profile WHERE id = 1").get();
  if (!existingProfile) {
    db.prepare(`
      INSERT INTO profile (
        id, full_name, headline, short_intro, profile_photo_url,
        about_who_i_am, about_education_summary, about_tech_interest,
        about_career_goals, about_passion, about_strengths,
        location, email, github_url, phone, availability_label, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      SEED_PROFILE.id,
      SEED_PROFILE.full_name,
      SEED_PROFILE.headline,
      SEED_PROFILE.short_intro,
      SEED_PROFILE.profile_photo_url,
      SEED_PROFILE.about_who_i_am,
      SEED_PROFILE.about_education_summary,
      SEED_PROFILE.about_tech_interest,
      SEED_PROFILE.about_career_goals,
      SEED_PROFILE.about_passion,
      JSON.stringify(SEED_PROFILE.about_strengths),
      SEED_PROFILE.location,
      SEED_PROFILE.email,
      SEED_PROFILE.github_url,
      SEED_PROFILE.phone,
      SEED_PROFILE.availability_label,
      nowIso()
    );
  }

  // Idempotent seed: resume
  const existingResume = db.prepare("SELECT id FROM resume WHERE id = 1").get();
  if (!existingResume) {
    db.prepare(`
      INSERT INTO resume (id, title, file_url, file_name, file_size_bytes, summary_note, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      SEED_RESUME.id,
      SEED_RESUME.title,
      SEED_RESUME.file_url,
      SEED_RESUME.file_name,
      SEED_RESUME.file_size_bytes,
      SEED_RESUME.summary_note,
      nowIso()
    );
  }

  // Idempotent seed: verified education details ONLY
  const eduCountRow = db.prepare("SELECT COUNT(*) as count FROM education").get() as { count: number };
  if (eduCountRow.count === 0) {
    const insertEdu = db.prepare(`
      INSERT INTO education (
        id, level, qualification, institution_name, board_or_university, branch_or_stream,
        passing_year, expected_graduation, first_year_result, second_year_result,
        marks_obtained, max_marks, percentage, cgpa, backlogs, grade_or_notes,
        sort_order, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const ts = nowIso();
    for (const item of SEED_EDUCATION) {
      insertEdu.run(
        crypto.randomUUID(),
        item.level,
        item.qualification,
        item.institution_name,
        item.board_or_university,
        item.branch_or_stream,
        item.passing_year,
        item.expected_graduation,
        item.first_year_result,
        item.second_year_result,
        item.marks_obtained,
        item.max_marks,
        item.percentage,
        item.cgpa,
        item.backlogs,
        item.grade_or_notes,
        item.sort_order,
        boolToInt(item.is_published),
        ts,
        ts
      );
    }
  }

  dbInstance = db;
  return db;
}

function mapProfile(row: Record<string, unknown>): Profile {
  return {
    id: Number(row.id),
    full_name: String(row.full_name ?? ""),
    headline: String(row.headline ?? ""),
    short_intro: String(row.short_intro ?? ""),
    profile_photo_url: String(row.profile_photo_url ?? ""),
    about_who_i_am: String(row.about_who_i_am ?? ""),
    about_education_summary: String(row.about_education_summary ?? ""),
    about_tech_interest: String(row.about_tech_interest ?? ""),
    about_career_goals: String(row.about_career_goals ?? ""),
    about_passion: String(row.about_passion ?? ""),
    about_strengths: parseJsonArray(row.about_strengths),
    location: String(row.location ?? ""),
    email: String(row.email ?? ""),
    github_url: String(row.github_url ?? ""),
    phone: String(row.phone ?? ""),
    availability_label: String(row.availability_label ?? ""),
    updated_at: String(row.updated_at ?? nowIso()),
  };
}

function mapEducation(row: Record<string, unknown>): Education {
  return {
    id: String(row.id),
    level: row.level as Education["level"],
    qualification: String(row.qualification ?? ""),
    institution_name: String(row.institution_name ?? ""),
    board_or_university: String(row.board_or_university ?? ""),
    branch_or_stream: String(row.branch_or_stream ?? ""),
    passing_year: String(row.passing_year ?? ""),
    expected_graduation: String(row.expected_graduation ?? ""),
    first_year_result: String(row.first_year_result ?? ""),
    second_year_result: String(row.second_year_result ?? ""),
    marks_obtained: String(row.marks_obtained ?? ""),
    max_marks: String(row.max_marks ?? ""),
    percentage: String(row.percentage ?? ""),
    cgpa: String(row.cgpa ?? ""),
    backlogs: String(row.backlogs ?? ""),
    grade_or_notes: String(row.grade_or_notes ?? ""),
    sort_order: Number(row.sort_order ?? 0),
    is_published: intToBool(row.is_published),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapSkill(row: Record<string, unknown>): Skill {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    category: row.category as Skill["category"],
    proficiency: Number(row.proficiency ?? 50),
    proficiency_label: String(row.proficiency_label ?? "Intermediate"),
    sort_order: Number(row.sort_order ?? 0),
    is_published: intToBool(row.is_published),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapProject(row: Record<string, unknown>): Project {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    short_description: String(row.short_description ?? ""),
    description: String(row.description ?? ""),
    thumbnail_url: String(row.thumbnail_url ?? ""),
    screenshots: parseJsonArray(row.screenshots),
    technologies: parseJsonArray(row.technologies),
    github_url: String(row.github_url ?? ""),
    live_demo_url: String(row.live_demo_url ?? ""),
    status: row.status as Project["status"],
    featured: intToBool(row.featured),
    is_published: intToBool(row.is_published),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapAchievement(row: Record<string, unknown>): Achievement {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    category: row.category as Achievement["category"],
    issuer: String(row.issuer ?? ""),
    event_date: String(row.event_date ?? ""),
    description: String(row.description ?? ""),
    certificate_url: String(row.certificate_url ?? ""),
    certificate_file_type: (row.certificate_file_type ?? "") as Achievement["certificate_file_type"],
    certificate_file_name: String(row.certificate_file_name ?? ""),
    is_published: intToBool(row.is_published),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapCertification(row: Record<string, unknown>): Certification {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    issuer: String(row.issuer ?? ""),
    issue_date: String(row.issue_date ?? ""),
    credential_id: String(row.credential_id ?? ""),
    credential_url: String(row.credential_url ?? ""),
    description: String(row.description ?? ""),
    certificate_url: String(row.certificate_url ?? ""),
    certificate_file_type: (row.certificate_file_type ?? "") as Certification["certificate_file_type"],
    certificate_file_name: String(row.certificate_file_name ?? ""),
    is_published: intToBool(row.is_published),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapResume(row: Record<string, unknown>): ResumeData {
  return {
    id: Number(row.id),
    title: String(row.title ?? ""),
    file_url: String(row.file_url ?? ""),
    file_name: String(row.file_name ?? ""),
    file_size_bytes: Number(row.file_size_bytes ?? 0),
    summary_note: String(row.summary_note ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapContactMessage(row: Record<string, unknown>): ContactMessage {
  return {
    id: String(row.id),
    sender_name: String(row.sender_name ?? ""),
    sender_email: String(row.sender_email ?? ""),
    subject: String(row.subject ?? ""),
    message: String(row.message ?? ""),
    is_read: intToBool(row.is_read),
    created_at: String(row.created_at ?? ""),
  };
}

export const sqliteRepo = {
  // Admin Auth (local mode)
  findAdminByEmail(email: string): (AdminUser & { password_hash: string }) | null {
    const db = getDb();
    const row = db
      .prepare("SELECT * FROM admin_users WHERE lower(email) = lower(?) AND is_active = 1")
      .get(email) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      id: String(row.id),
      email: String(row.email),
      name: String(row.name),
      is_active: intToBool(row.is_active),
      created_at: String(row.created_at),
      password_hash: String(row.password_hash),
    };
  },

  countAdmins(): number {
    const db = getDb();
    const row = db.prepare("SELECT COUNT(*) as count FROM admin_users").get() as { count: number };
    return row.count;
  },

  upsertAdmin(email: string, name: string, passwordHash: string): AdminUser {
    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM admin_users WHERE lower(email) = lower(?)")
      .get(email) as { id: string } | undefined;
    const ts = nowIso();
    if (existing) {
      db.prepare(
        "UPDATE admin_users SET name = ?, password_hash = ?, is_active = 1, updated_at = ? WHERE id = ?"
      ).run(name, passwordHash, ts, existing.id);
      return { id: existing.id, email: email.toLowerCase(), name, is_active: true, created_at: ts };
    }
    const id = crypto.randomUUID();
    db.prepare(
      "INSERT INTO admin_users (id, email, name, password_hash, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)"
    ).run(id, email.toLowerCase(), name, passwordHash, ts, ts);
    return { id, email: email.toLowerCase(), name, is_active: true, created_at: ts };
  },

  // Profile
  async getProfile(): Promise<Profile> {
    const db = getDb();
    const row = db.prepare("SELECT * FROM profile WHERE id = 1").get() as Record<string, unknown>;
    return mapProfile(row);
  },

  async updateProfile(input: Omit<Profile, "id" | "updated_at">): Promise<Profile> {
    const db = getDb();
    const ts = nowIso();
    db.prepare(`
      UPDATE profile SET
        full_name = ?, headline = ?, short_intro = ?, profile_photo_url = ?,
        about_who_i_am = ?, about_education_summary = ?, about_tech_interest = ?,
        about_career_goals = ?, about_passion = ?, about_strengths = ?,
        location = ?, email = ?, github_url = ?, phone = ?, availability_label = ?,
        updated_at = ?
      WHERE id = 1
    `).run(
      input.full_name,
      input.headline,
      input.short_intro,
      input.profile_photo_url,
      input.about_who_i_am,
      input.about_education_summary,
      input.about_tech_interest,
      input.about_career_goals,
      input.about_passion,
      JSON.stringify(input.about_strengths),
      input.location,
      input.email,
      input.github_url,
      input.phone,
      input.availability_label,
      ts
    );
    return this.getProfile();
  },

  // Education
  async listEducation(publishedOnly = false): Promise<Education[]> {
    const db = getDb();
    const sql = publishedOnly
      ? "SELECT * FROM education WHERE is_published = 1 ORDER BY sort_order ASC, created_at DESC"
      : "SELECT * FROM education ORDER BY sort_order ASC, created_at DESC";
    const rows = db.prepare(sql).all() as Record<string, unknown>[];
    return rows.map(mapEducation);
  },

  async createEducation(
    input: Omit<Education, "id" | "created_at" | "updated_at">
  ): Promise<Education> {
    const db = getDb();
    const id = crypto.randomUUID();
    const ts = nowIso();
    db.prepare(`
      INSERT INTO education (
        id, level, qualification, institution_name, board_or_university, branch_or_stream,
        passing_year, expected_graduation, first_year_result, second_year_result,
        marks_obtained, max_marks, percentage, cgpa, backlogs, grade_or_notes,
        sort_order, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.level,
      input.qualification,
      input.institution_name,
      input.board_or_university,
      input.branch_or_stream,
      input.passing_year,
      input.expected_graduation,
      input.first_year_result,
      input.second_year_result,
      input.marks_obtained,
      input.max_marks,
      input.percentage,
      input.cgpa,
      input.backlogs,
      input.grade_or_notes,
      input.sort_order,
      boolToInt(input.is_published),
      ts,
      ts
    );
    const row = db.prepare("SELECT * FROM education WHERE id = ?").get(id) as Record<string, unknown>;
    return mapEducation(row);
  },

  async updateEducation(
    id: string,
    input: Partial<Omit<Education, "id" | "created_at" | "updated_at">>
  ): Promise<Education | null> {
    const db = getDb();
    const existing = db.prepare("SELECT * FROM education WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    if (!existing) return null;
    const current = mapEducation(existing);
    const next = { ...current, ...input };
    db.prepare(`
      UPDATE education SET
        level = ?, qualification = ?, institution_name = ?, board_or_university = ?,
        branch_or_stream = ?, passing_year = ?, expected_graduation = ?,
        first_year_result = ?, second_year_result = ?, marks_obtained = ?,
        max_marks = ?, percentage = ?, cgpa = ?, backlogs = ?, grade_or_notes = ?,
        sort_order = ?, is_published = ?, updated_at = ?
      WHERE id = ?
    `).run(
      next.level,
      next.qualification,
      next.institution_name,
      next.board_or_university,
      next.branch_or_stream,
      next.passing_year,
      next.expected_graduation,
      next.first_year_result,
      next.second_year_result,
      next.marks_obtained,
      next.max_marks,
      next.percentage,
      next.cgpa,
      next.backlogs,
      next.grade_or_notes,
      next.sort_order,
      boolToInt(next.is_published),
      nowIso(),
      id
    );
    const row = db.prepare("SELECT * FROM education WHERE id = ?").get(id) as Record<string, unknown>;
    return mapEducation(row);
  },

  async deleteEducation(id: string): Promise<boolean> {
    const db = getDb();
    const res = db.prepare("DELETE FROM education WHERE id = ?").run(id);
    return Number(res.changes) > 0;
  },

  // Skills
  async listSkills(publishedOnly = false): Promise<Skill[]> {
    const db = getDb();
    const sql = publishedOnly
      ? "SELECT * FROM skills WHERE is_published = 1 ORDER BY category ASC, sort_order ASC, name ASC"
      : "SELECT * FROM skills ORDER BY category ASC, sort_order ASC, name ASC";
    const rows = db.prepare(sql).all() as Record<string, unknown>[];
    return rows.map(mapSkill);
  },

  async createSkill(input: Omit<Skill, "id" | "created_at" | "updated_at">): Promise<Skill> {
    const db = getDb();
    const id = crypto.randomUUID();
    const ts = nowIso();
    db.prepare(`
      INSERT INTO skills (id, name, category, proficiency, proficiency_label, sort_order, is_published, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.name,
      input.category,
      input.proficiency,
      input.proficiency_label,
      input.sort_order,
      boolToInt(input.is_published),
      ts,
      ts
    );
    const row = db.prepare("SELECT * FROM skills WHERE id = ?").get(id) as Record<string, unknown>;
    return mapSkill(row);
  },

  async updateSkill(
    id: string,
    input: Partial<Omit<Skill, "id" | "created_at" | "updated_at">>
  ): Promise<Skill | null> {
    const db = getDb();
    const existing = db.prepare("SELECT * FROM skills WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    if (!existing) return null;
    const next = { ...mapSkill(existing), ...input };
    db.prepare(`
      UPDATE skills SET name = ?, category = ?, proficiency = ?, proficiency_label = ?, sort_order = ?, is_published = ?, updated_at = ?
      WHERE id = ?
    `).run(
      next.name,
      next.category,
      next.proficiency,
      next.proficiency_label,
      next.sort_order,
      boolToInt(next.is_published),
      nowIso(),
      id
    );
    const row = db.prepare("SELECT * FROM skills WHERE id = ?").get(id) as Record<string, unknown>;
    return mapSkill(row);
  },

  async deleteSkill(id: string): Promise<boolean> {
    const db = getDb();
    const res = db.prepare("DELETE FROM skills WHERE id = ?").run(id);
    return Number(res.changes) > 0;
  },

  // Projects
  async listProjects(publishedOnly = false): Promise<Project[]> {
    const db = getDb();
    const sql = publishedOnly
      ? "SELECT * FROM projects WHERE is_published = 1 ORDER BY featured DESC, sort_order ASC, created_at DESC"
      : "SELECT * FROM projects ORDER BY sort_order ASC, created_at DESC";
    const rows = db.prepare(sql).all() as Record<string, unknown>[];
    return rows.map(mapProject);
  },

  async createProject(input: Omit<Project, "id" | "created_at" | "updated_at">): Promise<Project> {
    const db = getDb();
    const id = crypto.randomUUID();
    const ts = nowIso();
    db.prepare(`
      INSERT INTO projects (
        id, title, short_description, description, thumbnail_url, screenshots,
        technologies, github_url, live_demo_url, status, featured, is_published,
        sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.title,
      input.short_description,
      input.description,
      input.thumbnail_url,
      JSON.stringify(input.screenshots),
      JSON.stringify(input.technologies),
      input.github_url,
      input.live_demo_url,
      input.status,
      boolToInt(input.featured),
      boolToInt(input.is_published),
      input.sort_order,
      ts,
      ts
    );
    const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as Record<string, unknown>;
    return mapProject(row);
  },

  async updateProject(
    id: string,
    input: Partial<Omit<Project, "id" | "created_at" | "updated_at">>
  ): Promise<Project | null> {
    const db = getDb();
    const existing = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    if (!existing) return null;
    const next = { ...mapProject(existing), ...input };
    db.prepare(`
      UPDATE projects SET
        title = ?, short_description = ?, description = ?, thumbnail_url = ?,
        screenshots = ?, technologies = ?, github_url = ?, live_demo_url = ?,
        status = ?, featured = ?, is_published = ?, sort_order = ?, updated_at = ?
      WHERE id = ?
    `).run(
      next.title,
      next.short_description,
      next.description,
      next.thumbnail_url,
      JSON.stringify(next.screenshots),
      JSON.stringify(next.technologies),
      next.github_url,
      next.live_demo_url,
      next.status,
      boolToInt(next.featured),
      boolToInt(next.is_published),
      next.sort_order,
      nowIso(),
      id
    );
    const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as Record<string, unknown>;
    return mapProject(row);
  },

  async deleteProject(id: string): Promise<boolean> {
    const db = getDb();
    const res = db.prepare("DELETE FROM projects WHERE id = ?").run(id);
    return Number(res.changes) > 0;
  },

  // Achievements
  async listAchievements(publishedOnly = false): Promise<Achievement[]> {
    const db = getDb();
    const sql = publishedOnly
      ? "SELECT * FROM achievements WHERE is_published = 1 ORDER BY sort_order ASC, created_at DESC"
      : "SELECT * FROM achievements ORDER BY sort_order ASC, created_at DESC";
    const rows = db.prepare(sql).all() as Record<string, unknown>[];
    return rows.map(mapAchievement);
  },

  async createAchievement(
    input: Omit<Achievement, "id" | "created_at" | "updated_at">
  ): Promise<Achievement> {
    const db = getDb();
    const id = crypto.randomUUID();
    const ts = nowIso();
    db.prepare(`
      INSERT INTO achievements (
        id, title, category, issuer, event_date, description,
        certificate_url, certificate_file_type, certificate_file_name,
        is_published, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.title,
      input.category,
      input.issuer,
      input.event_date,
      input.description,
      input.certificate_url,
      input.certificate_file_type,
      input.certificate_file_name,
      boolToInt(input.is_published),
      input.sort_order,
      ts,
      ts
    );
    const row = db.prepare("SELECT * FROM achievements WHERE id = ?").get(id) as Record<string, unknown>;
    return mapAchievement(row);
  },

  async updateAchievement(
    id: string,
    input: Partial<Omit<Achievement, "id" | "created_at" | "updated_at">>
  ): Promise<Achievement | null> {
    const db = getDb();
    const existing = db.prepare("SELECT * FROM achievements WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    if (!existing) return null;
    const next = { ...mapAchievement(existing), ...input };
    db.prepare(`
      UPDATE achievements SET
        title = ?, category = ?, issuer = ?, event_date = ?, description = ?,
        certificate_url = ?, certificate_file_type = ?, certificate_file_name = ?,
        is_published = ?, sort_order = ?, updated_at = ?
      WHERE id = ?
    `).run(
      next.title,
      next.category,
      next.issuer,
      next.event_date,
      next.description,
      next.certificate_url,
      next.certificate_file_type,
      next.certificate_file_name,
      boolToInt(next.is_published),
      next.sort_order,
      nowIso(),
      id
    );
    const row = db.prepare("SELECT * FROM achievements WHERE id = ?").get(id) as Record<string, unknown>;
    return mapAchievement(row);
  },

  async deleteAchievement(id: string): Promise<boolean> {
    const db = getDb();
    const res = db.prepare("DELETE FROM achievements WHERE id = ?").run(id);
    return Number(res.changes) > 0;
  },

  // Certifications
  async listCertifications(publishedOnly = false): Promise<Certification[]> {
    const db = getDb();
    const sql = publishedOnly
      ? "SELECT * FROM certifications WHERE is_published = 1 ORDER BY sort_order ASC, created_at DESC"
      : "SELECT * FROM certifications ORDER BY sort_order ASC, created_at DESC";
    const rows = db.prepare(sql).all() as Record<string, unknown>[];
    return rows.map(mapCertification);
  },

  async createCertification(
    input: Omit<Certification, "id" | "created_at" | "updated_at">
  ): Promise<Certification> {
    const db = getDb();
    const id = crypto.randomUUID();
    const ts = nowIso();
    db.prepare(`
      INSERT INTO certifications (
        id, title, issuer, issue_date, credential_id, credential_url, description,
        certificate_url, certificate_file_type, certificate_file_name,
        is_published, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.title,
      input.issuer,
      input.issue_date,
      input.credential_id,
      input.credential_url,
      input.description,
      input.certificate_url,
      input.certificate_file_type,
      input.certificate_file_name,
      boolToInt(input.is_published),
      input.sort_order,
      ts,
      ts
    );
    const row = db.prepare("SELECT * FROM certifications WHERE id = ?").get(id) as Record<string, unknown>;
    return mapCertification(row);
  },

  async updateCertification(
    id: string,
    input: Partial<Omit<Certification, "id" | "created_at" | "updated_at">>
  ): Promise<Certification | null> {
    const db = getDb();
    const existing = db.prepare("SELECT * FROM certifications WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    if (!existing) return null;
    const next = { ...mapCertification(existing), ...input };
    db.prepare(`
      UPDATE certifications SET
        title = ?, issuer = ?, issue_date = ?, credential_id = ?, credential_url = ?,
        description = ?, certificate_url = ?, certificate_file_type = ?,
        certificate_file_name = ?, is_published = ?, sort_order = ?, updated_at = ?
      WHERE id = ?
    `).run(
      next.title,
      next.issuer,
      next.issue_date,
      next.credential_id,
      next.credential_url,
      next.description,
      next.certificate_url,
      next.certificate_file_type,
      next.certificate_file_name,
      boolToInt(next.is_published),
      next.sort_order,
      nowIso(),
      id
    );
    const row = db.prepare("SELECT * FROM certifications WHERE id = ?").get(id) as Record<string, unknown>;
    return mapCertification(row);
  },

  async deleteCertification(id: string): Promise<boolean> {
    const db = getDb();
    const res = db.prepare("DELETE FROM certifications WHERE id = ?").run(id);
    return Number(res.changes) > 0;
  },

  // Resume
  async getResume(): Promise<ResumeData> {
    const db = getDb();
    const row = db.prepare("SELECT * FROM resume WHERE id = 1").get() as Record<string, unknown>;
    return mapResume(row);
  },

  async updateResume(input: Omit<ResumeData, "id" | "updated_at">): Promise<ResumeData> {
    const db = getDb();
    db.prepare(`
      UPDATE resume SET title = ?, file_url = ?, file_name = ?, file_size_bytes = ?, summary_note = ?, updated_at = ?
      WHERE id = 1
    `).run(
      input.title,
      input.file_url,
      input.file_name,
      input.file_size_bytes,
      input.summary_note,
      nowIso()
    );
    return this.getResume();
  },

  // Contact Messages
  async listMessages(): Promise<ContactMessage[]> {
    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM contact_messages ORDER BY created_at DESC")
      .all() as Record<string, unknown>[];
    return rows.map(mapContactMessage);
  },

  async createMessage(
    input: Omit<ContactMessage, "id" | "is_read" | "created_at">
  ): Promise<ContactMessage> {
    const db = getDb();
    const id = crypto.randomUUID();
    const ts = nowIso();
    db.prepare(`
      INSERT INTO contact_messages (id, sender_name, sender_email, subject, message, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, 0, ?)
    `).run(id, input.sender_name, input.sender_email, input.subject, input.message, ts);
    const row = db.prepare("SELECT * FROM contact_messages WHERE id = ?").get(id) as Record<string, unknown>;
    return mapContactMessage(row);
  },

  async markMessageRead(id: string, isRead: boolean): Promise<ContactMessage | null> {
    const db = getDb();
    const existing = db.prepare("SELECT * FROM contact_messages WHERE id = ?").get(id);
    if (!existing) return null;
    db.prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?").run(boolToInt(isRead), id);
    const row = db.prepare("SELECT * FROM contact_messages WHERE id = ?").get(id) as Record<string, unknown>;
    return mapContactMessage(row);
  },

  async deleteMessage(id: string): Promise<boolean> {
    const db = getDb();
    const res = db.prepare("DELETE FROM contact_messages WHERE id = ?").run(id);
    return Number(res.changes) > 0;
  },

  // Aggregates
  async getPublicPortfolio(): Promise<PublicPortfolioData> {
    const [profile, education, skills, projects, achievements, certifications, resume] =
      await Promise.all([
        this.getProfile(),
        this.listEducation(true),
        this.listSkills(true),
        this.listProjects(true),
        this.listAchievements(true),
        this.listCertifications(true),
        this.getResume(),
      ]);
    return { profile, education, skills, projects, achievements, certifications, resume };
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const [projects, achievements, certifications, skills, education, messages, resume] =
      await Promise.all([
        this.listProjects(false),
        this.listAchievements(false),
        this.listCertifications(false),
        this.listSkills(false),
        this.listEducation(false),
        this.listMessages(),
        this.getResume(),
      ]);

    const publishedProjects = projects.filter((p) => p.is_published).length;
    const publishedAchievements = achievements.filter((a) => a.is_published).length;
    const publishedCertificates = certifications.filter((c) => c.is_published).length;
    const publishedSkills = skills.filter((s) => s.is_published).length;
    const publishedEducation = education.filter((e) => e.is_published).length;

    return {
      totalProjects: projects.length,
      publishedProjects,
      totalAchievements: achievements.length,
      publishedAchievements,
      totalCertificates: certifications.length,
      publishedCertificates,
      totalSkills: skills.length,
      publishedSkills,
      totalEducation: education.length,
      totalPublishedContent:
        publishedProjects +
        publishedAchievements +
        publishedCertificates +
        publishedSkills +
        publishedEducation,
      unreadMessages: messages.filter((m) => !m.is_read).length,
      totalMessages: messages.length,
      hasResume: Boolean(resume.file_url),
      storageMode: "sqlite",
    };
  },
};
