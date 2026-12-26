"use client";

import {
  Award,
  BadgeCheck,
  Database,
  FileText,
  FolderGit2,
  GraduationCap,
  Layers,
  Mail,
  Sparkles,
} from "lucide-react";
import type { DashboardStats } from "@/types/portfolio";

interface OverviewTabProps {
  stats: DashboardStats | null;
  onNavigate: (tab: string) => void;
}

export function OverviewTab({ stats, onNavigate }: OverviewTabProps) {
  const cards = [
    {
      label: "Total Projects",
      value: stats?.totalProjects ?? 0,
      sub: `${stats?.publishedProjects ?? 0} published`,
      icon: FolderGit2,
      tab: "projects",
      bg: "from-[#F1ECFF] to-[#FFFDF8]",
    },
    {
      label: "Total Achievements",
      value: stats?.totalAchievements ?? 0,
      sub: `${stats?.publishedAchievements ?? 0} published`,
      icon: Award,
      tab: "achievements",
      bg: "from-[#FBEFF4] to-[#FFFDF8]",
    },
    {
      label: "Total Certificates",
      value: stats?.totalCertificates ?? 0,
      sub: `${stats?.publishedCertificates ?? 0} published`,
      icon: BadgeCheck,
      tab: "achievements",
      bg: "from-[#F1ECFF] to-[#FFFDF8]",
    },
    {
      label: "Total Skills",
      value: stats?.totalSkills ?? 0,
      sub: `${stats?.publishedSkills ?? 0} published`,
      icon: Layers,
      tab: "skills",
      bg: "from-[#FBEFF4] to-[#FFFDF8]",
    },
    {
      label: "Published Content",
      value: stats?.totalPublishedContent ?? 0,
      sub: "Live on portfolio",
      icon: Sparkles,
      tab: "education",
      bg: "from-[#EAE0FF] to-[#FFFDF8]",
    },
    {
      label: "Contact Messages",
      value: stats?.totalMessages ?? 0,
      sub: `${stats?.unreadMessages ?? 0} unread`,
      icon: Mail,
      tab: "messages",
      bg: "from-[#F5DCE7] to-[#FFFDF8]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className={`rounded-3xl border border-[#8061A8]/14 bg-gradient-to-br ${card.bg} p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#8061A8]/30 hover:shadow-md`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7BC1]">
                    {card.label}
                  </p>
                  <p className="mt-2 font-serif text-4xl font-semibold text-[#35243D]">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-[#5E4A68]">{card.sub}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFFDF8] text-[#8061A8] shadow-sm ring-1 ring-[#8061A8]/12">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-6 shadow-sm">
          <h3 className="font-serif text-xl font-semibold text-[#35243D]">
            Quick Actions
          </h3>
          <p className="mt-1 text-xs text-[#5E4A68]">
            Jump directly into any section to update your live portfolio.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              { label: "Update Education", tab: "education", icon: GraduationCap },
              { label: "Add Project", tab: "projects", icon: FolderGit2 },
              { label: "Add Skills", tab: "skills", icon: Layers },
              { label: "Upload Resume", tab: "resume", icon: FileText },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => onNavigate(action.tab)}
                  className="flex items-center gap-2.5 rounded-2xl border border-[#8061A8]/14 bg-[#F1ECFF]/45 px-4 py-3 text-left text-xs font-semibold text-[#35243D] transition-colors hover:bg-[#F1ECFF]"
                >
                  <Icon className="h-4 w-4 text-[#8061A8]" />
                  {action.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[#8061A8]" />
            <h3 className="font-serif text-xl font-semibold text-[#35243D]">
              System Status
            </h3>
          </div>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-2xl bg-[#F1ECFF]/50 px-4 py-2.5">
              <span className="text-[#5E4A68]">Active Database Engine</span>
              <span className="rounded-full bg-[#8061A8] px-3 py-0.5 font-mono text-[11px] font-medium text-[#FFFDF8]">
                {stats?.storageMode === "supabase" ? "Supabase PostgreSQL" : "Local SQLite DB"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-[#FBEFF4]/70 px-4 py-2.5">
              <span className="text-[#5E4A68]">Resume PDF</span>
              <span className="font-semibold text-[#35243D]">
                {stats?.hasResume ? "Uploaded & Active" : "Not uploaded yet"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-[#F1ECFF]/35 px-4 py-2.5">
              <span className="text-[#5E4A68]">Education Entries</span>
              <span className="font-semibold text-[#35243D]">
                {stats?.totalEducation ?? 0} verified records
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
