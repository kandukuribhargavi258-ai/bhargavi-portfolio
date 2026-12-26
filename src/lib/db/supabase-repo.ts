import { SEED_EDUCATION, SEED_PROFILE, SEED_RESUME } from "@/lib/constants";
import { createSupabasePublicClient, createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Achievement,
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

async function getAdminClient() {
  return createSupabaseServerClient();
}

export const supabaseRepo = {
  async getProfile(usePublic = false): Promise<Profile> {
    const supabase = usePublic ? createSupabasePublicClient() : await getAdminClient();
    const { data, error } = await supabase.from("profile").select("*").eq("id", 1).maybeSingle();
    if (error || !data) {
      return {
        ...SEED_PROFILE,
        updated_at: new Date().toISOString(),
      };
    }
    return data as Profile;
  },

  async updateProfile(input: Omit<Profile, "id" | "updated_at">): Promise<Profile> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("profile")
      .upsert({ id: 1, ...input, updated_at: new Date().toISOString() })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Profile;
  },

  async listEducation(publishedOnly = false): Promise<Education[]> {
    const supabase = publishedOnly ? createSupabasePublicClient() : await getAdminClient();
    let query = supabase
      .from("education")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (publishedOnly) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error) {
      if (publishedOnly) {
        return SEED_EDUCATION.map((item, idx) => ({
          ...item,
          id: `seed-${idx}`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));
      }
      throw new Error(error.message);
    }
    return (data ?? []) as Education[];
  },

  async createEducation(
    input: Omit<Education, "id" | "created_at" | "updated_at">
  ): Promise<Education> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase.from("education").insert(input).select("*").single();
    if (error) throw new Error(error.message);
    return data as Education;
  },

  async updateEducation(
    id: string,
    input: Partial<Omit<Education, "id" | "created_at" | "updated_at">>
  ): Promise<Education | null> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("education")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Education) ?? null;
  },

  async deleteEducation(id: string): Promise<boolean> {
    const supabase = await getAdminClient();
    const { error } = await supabase.from("education").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  },

  async listSkills(publishedOnly = false): Promise<Skill[]> {
    const supabase = publishedOnly ? createSupabasePublicClient() : await getAdminClient();
    let query = supabase
      .from("skills")
      .select("*")
      .order("category", { ascending: true })
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (publishedOnly) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error) {
      if (publishedOnly) return [];
      throw new Error(error.message);
    }
    return (data ?? []) as Skill[];
  },

  async createSkill(input: Omit<Skill, "id" | "created_at" | "updated_at">): Promise<Skill> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase.from("skills").insert(input).select("*").single();
    if (error) throw new Error(error.message);
    return data as Skill;
  },

  async updateSkill(
    id: string,
    input: Partial<Omit<Skill, "id" | "created_at" | "updated_at">>
  ): Promise<Skill | null> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("skills")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Skill) ?? null;
  },

  async deleteSkill(id: string): Promise<boolean> {
    const supabase = await getAdminClient();
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  },

  async listProjects(publishedOnly = false): Promise<Project[]> {
    const supabase = publishedOnly ? createSupabasePublicClient() : await getAdminClient();
    let query = supabase
      .from("projects")
      .select("*")
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (publishedOnly) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error) {
      if (publishedOnly) return [];
      throw new Error(error.message);
    }
    return (data ?? []) as Project[];
  },

  async createProject(input: Omit<Project, "id" | "created_at" | "updated_at">): Promise<Project> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase.from("projects").insert(input).select("*").single();
    if (error) throw new Error(error.message);
    return data as Project;
  },

  async updateProject(
    id: string,
    input: Partial<Omit<Project, "id" | "created_at" | "updated_at">>
  ): Promise<Project | null> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("projects")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Project) ?? null;
  },

  async deleteProject(id: string): Promise<boolean> {
    const supabase = await getAdminClient();
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  },

  async listAchievements(publishedOnly = false): Promise<Achievement[]> {
    const supabase = publishedOnly ? createSupabasePublicClient() : await getAdminClient();
    let query = supabase
      .from("achievements")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (publishedOnly) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error) {
      if (publishedOnly) return [];
      throw new Error(error.message);
    }
    return (data ?? []) as Achievement[];
  },

  async createAchievement(
    input: Omit<Achievement, "id" | "created_at" | "updated_at">
  ): Promise<Achievement> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase.from("achievements").insert(input).select("*").single();
    if (error) throw new Error(error.message);
    return data as Achievement;
  },

  async updateAchievement(
    id: string,
    input: Partial<Omit<Achievement, "id" | "created_at" | "updated_at">>
  ): Promise<Achievement | null> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("achievements")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Achievement) ?? null;
  },

  async deleteAchievement(id: string): Promise<boolean> {
    const supabase = await getAdminClient();
    const { error } = await supabase.from("achievements").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  },

  async listCertifications(publishedOnly = false): Promise<Certification[]> {
    const supabase = publishedOnly ? createSupabasePublicClient() : await getAdminClient();
    let query = supabase
      .from("certifications")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (publishedOnly) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error) {
      if (publishedOnly) return [];
      throw new Error(error.message);
    }
    return (data ?? []) as Certification[];
  },

  async createCertification(
    input: Omit<Certification, "id" | "created_at" | "updated_at">
  ): Promise<Certification> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("certifications")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Certification;
  },

  async updateCertification(
    id: string,
    input: Partial<Omit<Certification, "id" | "created_at" | "updated_at">>
  ): Promise<Certification | null> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("certifications")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Certification) ?? null;
  },

  async deleteCertification(id: string): Promise<boolean> {
    const supabase = await getAdminClient();
    const { error } = await supabase.from("certifications").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  },

  async getResume(usePublic = false): Promise<ResumeData> {
    const supabase = usePublic ? createSupabasePublicClient() : await getAdminClient();
    const { data, error } = await supabase.from("resume").select("*").eq("id", 1).maybeSingle();
    if (error || !data) {
      return { ...SEED_RESUME, updated_at: new Date().toISOString() };
    }
    return data as ResumeData;
  },

  async updateResume(input: Omit<ResumeData, "id" | "updated_at">): Promise<ResumeData> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("resume")
      .upsert({ id: 1, ...input, updated_at: new Date().toISOString() })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ResumeData;
  },

  async listMessages(): Promise<ContactMessage[]> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as ContactMessage[];
  },

  async createMessage(
    input: Omit<ContactMessage, "id" | "is_read" | "created_at">
  ): Promise<ContactMessage> {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("contact_messages")
      .insert({ ...input, is_read: false })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ContactMessage;
  },

  async markMessageRead(id: string, isRead: boolean): Promise<ContactMessage | null> {
    const supabase = await getAdminClient();
    const { data, error } = await supabase
      .from("contact_messages")
      .update({ is_read: isRead })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as ContactMessage) ?? null;
  },

  async deleteMessage(id: string): Promise<boolean> {
    const supabase = await getAdminClient();
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  },

  async getPublicPortfolio(): Promise<PublicPortfolioData> {
    const [profile, education, skills, projects, achievements, certifications, resume] =
      await Promise.all([
        this.getProfile(true),
        this.listEducation(true),
        this.listSkills(true),
        this.listProjects(true),
        this.listAchievements(true),
        this.listCertifications(true),
        this.getResume(true),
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
        this.getResume(false),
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
      storageMode: "supabase",
    };
  },
};
