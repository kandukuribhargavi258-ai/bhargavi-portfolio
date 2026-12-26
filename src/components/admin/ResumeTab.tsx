"use client";

import { useEffect, useState } from "react";
import { Download, FileText, Loader2, Save, Trash2 } from "lucide-react";
import type { ResumeData } from "@/types/portfolio";
import { FileUploader } from "./FileUploader";

interface ResumeTabProps {
  resume: ResumeData | null;
  onRefresh: () => Promise<void>;
  onToast: (type: "success" | "error", msg: string) => void;
}

export function ResumeTab({ resume, onRefresh, onToast }: ResumeTabProps) {
  const [title, setTitle] = useState("");
  const [summaryNote, setSummaryNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (resume) {
      setTitle(resume.title);
      setSummaryNote(resume.summary_note);
    }
  }, [resume]);

  if (!resume) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#8061A8]" />
      </div>
    );
  }

  const handleSaveMeta = async (overrides?: Partial<ResumeData>) => {
    setSaving(true);
    try {
      const payload = {
        title: overrides?.title ?? title,
        summary_note: overrides?.summary_note ?? summaryNote,
        file_url: overrides?.file_url ?? resume.file_url,
        file_name: overrides?.file_name ?? resume.file_name,
        file_size_bytes: overrides?.file_size_bytes ?? resume.file_size_bytes,
      };
      const res = await fetch("/api/admin/resume", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        onToast("error", "Failed to save resume details.");
        return;
      }
      onToast("success", "Resume updated and live on your portfolio!");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResume = async () => {
    if (!confirm("Remove the currently uploaded resume PDF?")) return;
    const res = await fetch("/api/admin/resume", { method: "DELETE" });
    if (res.ok) {
      onToast("success", "Resume PDF removed.");
      await onRefresh();
    } else {
      onToast("error", "Failed to remove resume.");
    }
  };

  const downloadUrl = resume.file_url
    ? resume.file_url.startsWith("/api/uploads/")
      ? `${resume.file_url}?download=1`
      : resume.file_url
    : "";

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
          Manage Resume (PDF)
        </h3>
        <p className="text-xs text-[#5E4A68]">
          Upload or replace your PDF resume anytime. Your public View &amp; Download buttons update automatically.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-6 shadow-sm lg:col-span-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
              Display Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
              Note (Shown when no PDF is uploaded)
            </label>
            <textarea
              rows={2}
              value={summaryNote}
              onChange={(e) => setSummaryNote(e.target.value)}
              className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm"
            />
          </div>

          <FileUploader
            folder="resume"
            accept="application/pdf"
            label={resume.file_url ? "Replace Resume PDF" : "Upload Resume PDF"}
            hint="Max 10MB"
            onUploaded={async (res) => {
              await handleSaveMeta({
                file_url: res.url,
                file_name: res.originalName,
                file_size_bytes: res.sizeBytes,
              });
            }}
            onError={(msg) => onToast("error", msg)}
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveMeta()}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save Title
            </button>
            {resume.file_url ? (
              <>
                <a
                  href={downloadUrl}
                  download
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
                <button
                  type="button"
                  onClick={handleDeleteResume}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove PDF
                </button>
              </>
            ) : null}
          </div>

          {resume.file_url ? (
            <div className="rounded-2xl bg-[#F1ECFF]/60 p-3.5 text-xs text-[#5E4A68]">
              <p className="font-semibold text-[#35243D]">Active file: {resume.file_name}</p>
              <p className="mt-1 break-all font-mono text-[10px]">
                Public URL: {resume.file_url}
              </p>
            </div>
          ) : null}
        </div>

        <div className="flex min-h-[420px] flex-col overflow-hidden rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] shadow-sm lg:col-span-7">
          {resume.file_url ? (
            <iframe
              src={resume.file_url}
              title="Resume Preview"
              className="h-full min-h-[460px] w-full flex-1 bg-white"
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <FileText className="mb-3 h-10 w-10 text-[#9A7BC1]" />
              <p className="font-serif text-xl font-semibold text-[#35243D]">
                No PDF resume uploaded yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#5E4A68]">
                Upload a PDF on the left to preview it here and enable public downloads on your portfolio.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
