"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Eye, FileText, Sparkles, X } from "lucide-react";
import type { ResumeData } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumeSection({ resume }: { resume: ResumeData }) {
  const [viewerOpen, setViewerOpen] = useState(false);
  const hasResume = Boolean(resume.file_url);
  const downloadUrl = hasResume
    ? resume.file_url.startsWith("/api/uploads/")
      ? `${resume.file_url}?download=1`
      : resume.file_url
    : "";

  const updatedLabel = resume.updated_at
    ? new Date(resume.updated_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <section id="resume" className="relative bg-[#FFFDF8] py-24 sm:py-28">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Curriculum Vitae"
          title="My"
          italicAccent="resume"
          description="Always kept up to date and directly replaceable from the private admin dashboard."
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-[2.2rem] border border-[#8061A8]/18 bg-gradient-to-br from-[#F1ECFF] via-[#FFFDF8] to-[#FBEFF4] p-8 shadow-xl shadow-[#8061A8]/10 sm:p-12"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#F5DCE7]/80 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-[#E5DCFF]/80 blur-2xl" />

          <div className="relative z-10 flex flex-col items-center gap-8 text-center md:flex-row md:text-left">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-[#8061A8] to-[#9A7BC1] text-[#FFFDF8] shadow-lg shadow-[#8061A8]/30">
              <FileText className="h-9 w-9" strokeWidth={1.6} />
            </div>

            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF8]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8061A8]">
                <Sparkles className="h-3 w-3" />
                {hasResume ? "PDF Ready" : "Pending Upload"}
              </div>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-[#35243D] sm:text-3xl">
                {resume.title || "Kandukuri Bhargavi — Resume"}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5E4A68]">
                {hasResume
                  ? `File: ${resume.file_name || "Resume.pdf"}${
                      resume.file_size_bytes ? ` · ${formatBytes(resume.file_size_bytes)}` : ""
                    }${updatedLabel ? ` · Updated ${updatedLabel}` : ""}`
                  : resume.summary_note ||
                    "Upload your latest PDF resume from the Admin Dashboard to enable instant preview and download."}
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                {hasResume ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setViewerOpen(true)}
                      className="btn-secondary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                    >
                      <Eye className="h-4 w-4 text-[#8061A8]" />
                      View Resume
                    </button>
                    <a
                      href={downloadUrl}
                      download
                      className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                    >
                      <Download className="h-4 w-4" />
                      Download Resume
                    </a>
                  </>
                ) : (
                  <p className="rounded-full border border-[#8061A8]/18 bg-[#FFFDF8]/80 px-5 py-2.5 text-xs font-medium text-[#7B6586]">
                    Resume PDF will be available for preview &amp; download shortly.
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Embedded PDF Modal */}
      <AnimatePresence>
        {viewerOpen && hasResume ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#35243D]/55 p-4 backdrop-blur-sm"
            onClick={() => setViewerOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] bg-[#FFFDF8] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#8061A8]/14 px-6 py-4">
                <h3 className="font-serif text-xl font-semibold text-[#35243D]">
                  {resume.title || "Resume"}
                </h3>
                <div className="flex items-center gap-2">
                  <a
                    href={downloadUrl}
                    download
                    className="btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setViewerOpen(false)}
                    aria-label="Close resume viewer"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1ECFF] text-[#35243D]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <iframe
                src={resume.file_url}
                title={resume.title || "Resume PDF"}
                className="flex-1 bg-white"
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
