"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BadgeCheck,
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Trophy,
  X,
} from "lucide-react";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/constants";
import type { Achievement, Certification } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

interface CombinedItem {
  id: string;
  kind: "achievement" | "certification";
  title: string;
  categoryLabel: string;
  issuer: string;
  date: string;
  description: string;
  credentialId?: string;
  credentialUrl?: string;
  certificateUrl: string;
  certificateFileType: "" | "image" | "pdf";
}

interface AchievementsSectionProps {
  achievements: Achievement[];
  certifications: Certification[];
}

export function AchievementsSection({
  achievements,
  certifications,
}: AchievementsSectionProps) {
  const [activeTab, setActiveTab] = useState<string>("All");
  const [previewItem, setPreviewItem] = useState<CombinedItem | null>(null);

  const combined: CombinedItem[] = [
    ...certifications.map((c) => ({
      id: `cert-${c.id}`,
      kind: "certification" as const,
      title: c.title,
      categoryLabel: "Certification",
      issuer: c.issuer,
      date: c.issue_date,
      description: c.description,
      credentialId: c.credential_id,
      credentialUrl: c.credential_url,
      certificateUrl: c.certificate_url,
      certificateFileType: c.certificate_file_type,
    })),
    ...achievements.map((a) => ({
      id: `ach-${a.id}`,
      kind: "achievement" as const,
      title: a.title,
      categoryLabel: a.category,
      issuer: a.issuer,
      date: a.event_date,
      description: a.description,
      certificateUrl: a.certificate_url,
      certificateFileType: a.certificate_file_type,
    })),
  ];

  const tabs = ["All", "Certification", ...ACHIEVEMENT_CATEGORIES];
  const visible =
    activeTab === "All"
      ? combined
      : combined.filter((item) => item.categoryLabel === activeTab);

  return (
    <section
      id="achievements"
      className="section-gradient-lavender relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Milestones"
          title="Achievements &"
          italicAccent="certifications"
          description="Academic honors, technical achievements, certifications, hackathons, workshops, awards, and participation certificates — with uploaded image and PDF previews."
        />

        {combined.length > 0 ? (
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-[#8061A8] text-[#FFFDF8] shadow-md shadow-[#8061A8]/25"
                      : "border border-[#8061A8]/18 bg-[#FFFDF8]/85 text-[#5E4A68] hover:bg-[#F1ECFF]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        ) : null}

        {visible.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card mx-auto max-w-2xl rounded-[2rem] p-10 text-center sm:p-14"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F1ECFF] to-[#F5DCE7] text-[#8061A8]">
              <Trophy className="h-7 w-7" strokeWidth={1.7} />
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
              {combined.length === 0
                ? "Ready for achievements & certificates"
                : `No entries in ${activeTab}`}
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5E4A68]">
              {combined.length === 0
                ? "Academic awards, technical recognitions, hackathon entries, workshop certificates, and verified credentials can be uploaded as images or PDFs directly from the Admin Panel."
                : "Select another category tab to browse other records."}
            </p>
          </motion.div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((item, idx) => {
              const Icon =
                item.kind === "certification" ? BadgeCheck : Award;
              const downloadUrl = item.certificateUrl
                ? item.certificateUrl.startsWith("/api/uploads/")
                  ? `${item.certificateUrl}?download=1`
                  : item.certificateUrl
                : "";

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  className="premium-card flex flex-col overflow-hidden rounded-3xl"
                >
                  {item.certificateUrl && item.certificateFileType === "image" ? (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1ECFF]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.certificateUrl}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </button>
                  ) : item.certificateUrl && item.certificateFileType === "pdf" ? (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F1ECFF] to-[#F5DCE7] text-[#8061A8] transition-opacity hover:opacity-90"
                    >
                      <FileText className="h-9 w-9" strokeWidth={1.6} />
                      <span className="font-mono text-[11px] uppercase tracking-widest">
                        PDF Certificate
                      </span>
                    </button>
                  ) : null}

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1ECFF] px-3 py-1 text-[11px] font-semibold text-[#8061A8]">
                        <Icon className="h-3.5 w-3.5" />
                        {item.categoryLabel}
                      </span>
                      {item.date ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#7B6586]">
                          <Calendar className="h-3 w-3" />
                          {item.date}
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-4 font-serif text-lg font-semibold leading-snug text-[#35243D]">
                      {item.title}
                    </h3>
                    {item.issuer ? (
                      <p className="mt-1 text-xs font-medium text-[#8061A8]">
                        {item.issuer}
                      </p>
                    ) : null}
                    {item.description ? (
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-[#5E4A68]">
                        {item.description}
                      </p>
                    ) : null}
                    {item.credentialId ? (
                      <p className="mt-3 font-mono text-[10px] text-[#7B6586]">
                        ID: {item.credentialId}
                      </p>
                    ) : null}

                    {(item.certificateUrl || item.credentialUrl) ? (
                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#8061A8]/12 pt-4">
                        {item.certificateUrl ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setPreviewItem(item)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#F1ECFF] px-3.5 py-1.5 text-xs font-semibold text-[#8061A8] transition-colors hover:bg-[#E5DCFF]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </button>
                            <a
                              href={downloadUrl}
                              download
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#8061A8]/20 px-3.5 py-1.5 text-xs font-semibold text-[#35243D] transition-colors hover:bg-[#F5DCE7]/50"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </a>
                          </>
                        ) : null}
                        {item.credentialUrl ? (
                          <a
                            href={item.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8061A8] hover:underline"
                          >
                            Verify <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Certificate Preview Modal */}
      <AnimatePresence>
        {previewItem ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#35243D]/55 p-4 backdrop-blur-sm"
            onClick={() => setPreviewItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] bg-[#FFFDF8] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#8061A8]/14 px-6 py-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A7BC1]">
                    {previewItem.categoryLabel}
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#35243D]">
                    {previewItem.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={
                      previewItem.certificateUrl.startsWith("/api/uploads/")
                        ? `${previewItem.certificateUrl}?download=1`
                        : previewItem.certificateUrl
                    }
                    download
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    aria-label="Close certificate preview"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1ECFF] text-[#35243D]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-auto bg-[#F1ECFF]/40 p-4">
                {previewItem.certificateFileType === "pdf" ? (
                  <iframe
                    src={previewItem.certificateUrl}
                    title={previewItem.title}
                    className="h-[70vh] w-full rounded-2xl border border-[#8061A8]/14 bg-white"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewItem.certificateUrl}
                    alt={previewItem.title}
                    className="mx-auto max-h-[72vh] rounded-2xl object-contain shadow-lg"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
