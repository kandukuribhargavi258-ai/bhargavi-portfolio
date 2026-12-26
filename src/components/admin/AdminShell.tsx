"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  User,
  UserCircle,
  X,
} from "lucide-react";
import type {
  Achievement,
  Certification,
  ContactMessage,
  DashboardStats,
  Education,
  Profile,
  Project,
  ResumeData,
  Skill,
} from "@/types/portfolio";
import { AboutTab } from "./AboutTab";
import { AchievementsTab } from "./AchievementsTab";
import { EducationTab } from "./EducationTab";
import { MessagesTab } from "./MessagesTab";
import { OverviewTab } from "./OverviewTab";
import { ProfileTab } from "./ProfileTab";
import { ProjectsTab } from "./ProjectsTab";
import { ResumeTab } from "./ResumeTab";
import { SkillsTab } from "./SkillsTab";

interface AdminShellProps {
  user: { email: string; name: string };
  storageMode: "supabase" | "sqlite";
}

const NAV_ITEMS = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "profile", label: "Manage Profile", icon: UserCircle },
  { id: "about", label: "Manage About Me", icon: User },
  { id: "education", label: "Manage Education", icon: GraduationCap },
  { id: "skills", label: "Manage Skills", icon: Layers },
  { id: "projects", label: "Manage Projects", icon: FolderGit2 },
  { id: "achievements", label: "Achievements & Certs", icon: Award },
  { id: "resume", label: "Manage Resume", icon: FileText },
  { id: "messages", label: "Contact Messages", icon: Mail },
];

export function AdminShell({ user, storageMode }: AdminShellProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [education, setEducation] = useState<Education[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const showToast = useCallback((type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3600);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [
        statsRes,
        profileRes,
        eduRes,
        skillsRes,
        projRes,
        achRes,
        certRes,
        resumeRes,
        msgRes,
      ] = await Promise.all([
        fetch("/api/admin/stats", { cache: "no-store" }),
        fetch("/api/admin/profile", { cache: "no-store" }),
        fetch("/api/admin/education", { cache: "no-store" }),
        fetch("/api/admin/skills", { cache: "no-store" }),
        fetch("/api/admin/projects", { cache: "no-store" }),
        fetch("/api/admin/achievements", { cache: "no-store" }),
        fetch("/api/admin/certifications", { cache: "no-store" }),
        fetch("/api/admin/resume", { cache: "no-store" }),
        fetch("/api/admin/messages", { cache: "no-store" }),
      ]);

      if (statsRes.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (statsRes.ok) setStats(await statsRes.json());
      if (profileRes.ok) setProfile(await profileRes.json());
      if (eduRes.ok) setEducation(await eduRes.json());
      if (skillsRes.ok) setSkills(await skillsRes.json());
      if (projRes.ok) setProjects(await projRes.json());
      if (achRes.ok) setAchievements(await achRes.json());
      if (certRes.ok) setCertifications(await certRes.json());
      if (resumeRes.ok) setResume(await resumeRes.json());
      if (msgRes.ok) setMessages(await msgRes.json());
    } catch {
      showToast("error", "Unable to load dashboard data.");
    }
  }, [router, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveProfile = async (next: Profile) => {
    const res = await fetch("/api/admin/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    const data = (await res.json()) as Profile & { error?: string };
    if (!res.ok) {
      showToast("error", data.error || "Unable to save changes.");
      return;
    }
    setProfile(data);
    showToast("success", "Saved! Your public portfolio is updated.");
    await loadAll();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-[#8061A8]/12 px-5 py-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8061A8] to-[#9A7BC1] font-serif text-base italic font-semibold text-[#FFFDF8]">
          KB
        </span>
        <div className="min-w-0">
          <p className="truncate font-serif text-base font-semibold text-[#35243D]">
            Admin Studio
          </p>
          <p className="truncate text-[11px] text-[#7B6586]">{user.email}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const badge =
            item.id === "messages" && (stats?.unreadMessages ?? 0) > 0
              ? stats?.unreadMessages
              : null;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                isActive
                  ? "bg-gradient-to-r from-[#8061A8] to-[#9A7BC1] text-[#FFFDF8] shadow-md shadow-[#8061A8]/25"
                  : "text-[#5E4A68] hover:bg-[#F1ECFF] hover:text-[#35243D]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {badge ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-[#FFFDF8] text-[#8061A8]"
                      : "bg-[#8061A8] text-[#FFFDF8]"
                  }`}
                >
                  {badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[#8061A8]/12 p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#8061A8]" />
          Preview Website
        </a>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F3FF]/60">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#8061A8]/14 bg-[#FFFDF8] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="fixed inset-0 bg-[#35243D]/40 backdrop-blur-sm" />
          <aside
            className="relative z-10 h-full w-72 bg-[#FFFDF8] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 rounded-full bg-[#F1ECFF] p-1.5"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#8061A8]/12 bg-[#FFFDF8]/90 px-5 py-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-[#8061A8]/20 p-2 text-[#35243D] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-serif text-xl font-semibold text-[#35243D] sm:text-2xl">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? "Dashboard"}
              </h1>
              <p className="hidden text-xs text-[#7B6586] sm:block">
                Welcome back, {user.name} ·{" "}
                {storageMode === "supabase" ? "Supabase Mode" : "Local SQLite Mode"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Preview Website
            </a>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-7 sm:px-8">
          {activeTab === "overview" ? (
            <OverviewTab stats={stats} onNavigate={setActiveTab} />
          ) : null}
          {activeTab === "profile" ? (
            <ProfileTab
              profile={profile}
              onSave={handleSaveProfile}
              onToast={showToast}
            />
          ) : null}
          {activeTab === "about" ? (
            <AboutTab profile={profile} onSave={handleSaveProfile} />
          ) : null}
          {activeTab === "education" ? (
            <EducationTab
              items={education}
              onRefresh={loadAll}
              onToast={showToast}
            />
          ) : null}
          {activeTab === "skills" ? (
            <SkillsTab items={skills} onRefresh={loadAll} onToast={showToast} />
          ) : null}
          {activeTab === "projects" ? (
            <ProjectsTab
              items={projects}
              onRefresh={loadAll}
              onToast={showToast}
            />
          ) : null}
          {activeTab === "achievements" ? (
            <AchievementsTab
              achievements={achievements}
              certifications={certifications}
              onRefresh={loadAll}
              onToast={showToast}
            />
          ) : null}
          {activeTab === "resume" ? (
            <ResumeTab
              resume={resume}
              onRefresh={loadAll}
              onToast={showToast}
            />
          ) : null}
          {activeTab === "messages" ? (
            <MessagesTab
              messages={messages}
              onRefresh={loadAll}
              onToast={showToast}
            />
          ) : null}
        </main>
      </div>

      {/* Floating Toast */}
      {toast ? (
        <div
          role="status"
          className={`fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      ) : null}
    </div>
  );
}
