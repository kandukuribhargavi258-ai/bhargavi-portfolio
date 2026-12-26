"use client";

import { useState } from "react";
import { Award, BadgeCheck, FileText, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/constants";
import type {
  Achievement,
  AchievementCategory,
  CertificateFileType,
  Certification,
} from "@/types/portfolio";
import { FileUploader } from "./FileUploader";

interface AchievementsTabProps {
  achievements: Achievement[];
  certifications: Certification[];
  onRefresh: () => Promise<void>;
  onToast: (type: "success" | "error", msg: string) => void;
}

export function AchievementsTab({
  achievements,
  certifications,
  onRefresh,
  onToast,
}: AchievementsTabProps) {
  const [subTab, setSubTab] = useState<"achievements" | "certifications">("achievements");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [achForm, setAchForm] = useState({
    title: "",
    category: "Academic Achievement" as AchievementCategory,
    issuer: "",
    event_date: "",
    description: "",
    certificate_url: "",
    certificate_file_type: "" as CertificateFileType,
    certificate_file_name: "",
    is_published: true,
    sort_order: 0,
  });

  const [certForm, setCertForm] = useState({
    title: "",
    issuer: "",
    issue_date: "",
    credential_id: "",
    credential_url: "",
    description: "",
    certificate_url: "",
    certificate_file_type: "" as CertificateFileType,
    certificate_file_name: "",
    is_published: true,
    sort_order: 0,
  });

  const openCreate = () => {
    setEditingId(null);
    if (subTab === "achievements") {
      setAchForm({
        title: "",
        category: "Academic Achievement",
        issuer: "",
        event_date: "",
        description: "",
        certificate_url: "",
        certificate_file_type: "",
        certificate_file_name: "",
        is_published: true,
        sort_order: achievements.length + 1,
      });
    } else {
      setCertForm({
        title: "",
        issuer: "",
        issue_date: "",
        credential_id: "",
        credential_url: "",
        description: "",
        certificate_url: "",
        certificate_file_type: "",
        certificate_file_name: "",
        is_published: true,
        sort_order: certifications.length + 1,
      });
    }
    setShowForm(true);
  };

  const handleSaveAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `/api/admin/achievements/${editingId}` : "/api/admin/achievements",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(achForm),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast("error", data.error || "Unable to save achievement.");
        return;
      }
      onToast("success", editingId ? "Achievement updated!" : "Achievement added!");
      setShowForm(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCertification = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `/api/admin/certifications/${editingId}` : "/api/admin/certifications",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(certForm),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast("error", data.error || "Unable to save certification.");
        return;
      }
      onToast("success", editingId ? "Certification updated!" : "Certification added!");
      setShowForm(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const deleteAchievement = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    const res = await fetch(`/api/admin/achievements/${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast("success", "Achievement deleted.");
      await onRefresh();
    } else {
      onToast("error", "Delete failed.");
    }
  };

  const deleteCertification = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    const res = await fetch(`/api/admin/certifications/${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast("success", "Certification deleted.");
      await onRefresh();
    } else {
      onToast("error", "Delete failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
            Achievements &amp; Certifications
          </h3>
          <p className="text-xs text-[#5E4A68]">
            Upload certificate images or PDFs for awards, hackathons, workshops, and credentials.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add {subTab === "achievements" ? "Achievement" : "Certification"}
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-full border border-[#8061A8]/16 bg-[#FFFDF8] p-1">
        <button
          type="button"
          onClick={() => {
            setSubTab("achievements");
            setShowForm(false);
          }}
          className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
            subTab === "achievements"
              ? "bg-[#8061A8] text-[#FFFDF8]"
              : "text-[#5E4A68] hover:text-[#35243D]"
          }`}
        >
          Achievements ({achievements.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab("certifications");
            setShowForm(false);
          }}
          className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
            subTab === "certifications"
              ? "bg-[#8061A8] text-[#FFFDF8]"
              : "text-[#5E4A68] hover:text-[#35243D]"
          }`}
        >
          Certifications ({certifications.length})
        </button>
      </div>

      {/* Form */}
      {showForm && subTab === "achievements" ? (
        <form
          onSubmit={handleSaveAchievement}
          className="rounded-3xl border border-[#8061A8]/22 bg-[#FFFDF8] p-6 shadow-md"
        >
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-serif text-xl font-semibold text-[#35243D]">
              {editingId ? "Edit Achievement" : "New Achievement"}
            </h4>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-full bg-[#F1ECFF] p-2">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Title *</label>
              <input
                type="text"
                required
                value={achForm.title}
                onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Category *</label>
              <select
                value={achForm.category}
                onChange={(e) =>
                  setAchForm({ ...achForm, category: e.target.value as AchievementCategory })
                }
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              >
                {ACHIEVEMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Issuer / Organizer
              </label>
              <input
                type="text"
                value={achForm.issuer}
                onChange={(e) => setAchForm({ ...achForm, issuer: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Date</label>
              <input
                type="text"
                value={achForm.event_date}
                onChange={(e) => setAchForm({ ...achForm, event_date: e.target.value })}
                placeholder="e.g., March 2026"
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Description</label>
              <textarea
                rows={3}
                value={achForm.description}
                onChange={(e) => setAchForm({ ...achForm, description: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Certificate Upload (Image or PDF)
              </label>
              {achForm.certificate_url ? (
                <p className="mb-2 text-xs text-emerald-700">
                  Attached: {achForm.certificate_file_name || "Certificate file"} ({achForm.certificate_file_type.toUpperCase()})
                </p>
              ) : null}
              <FileUploader
                folder="certificates"
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                label="Upload Certificate Image or PDF"
                onUploaded={(res) => {
                  setAchForm({
                    ...achForm,
                    certificate_url: res.url,
                    certificate_file_type: res.fileType,
                    certificate_file_name: res.originalName,
                  });
                  onToast("success", "Certificate uploaded!");
                }}
                onError={(msg) => onToast("error", msg)}
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={achForm.is_published}
                onChange={(e) => setAchForm({ ...achForm, is_published: e.target.checked })}
                className="h-4 w-4 accent-[#8061A8]"
              />
              Published
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary rounded-full px-5 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2 text-xs font-semibold">
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                Save Achievement
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {showForm && subTab === "certifications" ? (
        <form
          onSubmit={handleSaveCertification}
          className="rounded-3xl border border-[#8061A8]/22 bg-[#FFFDF8] p-6 shadow-md"
        >
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-serif text-xl font-semibold text-[#35243D]">
              {editingId ? "Edit Certification" : "New Certification"}
            </h4>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-full bg-[#F1ECFF] p-2">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Title *</label>
              <input
                type="text"
                required
                value={certForm.title}
                onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Issuing Organization</label>
              <input
                type="text"
                value={certForm.issuer}
                onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Issue Date</label>
              <input
                type="text"
                value={certForm.issue_date}
                onChange={(e) => setCertForm({ ...certForm, issue_date: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Credential ID</label>
              <input
                type="text"
                value={certForm.credential_id}
                onChange={(e) => setCertForm({ ...certForm, credential_id: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Verification URL</label>
              <input
                type="url"
                value={certForm.credential_url}
                onChange={(e) => setCertForm({ ...certForm, credential_url: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">Description</label>
              <textarea
                rows={2}
                value={certForm.description}
                onChange={(e) => setCertForm({ ...certForm, description: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Certificate File (Image or PDF)
              </label>
              {certForm.certificate_url ? (
                <p className="mb-2 text-xs text-emerald-700">
                  Attached: {certForm.certificate_file_name || "Certificate"} ({certForm.certificate_file_type.toUpperCase()})
                </p>
              ) : null}
              <FileUploader
                folder="certificates"
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                label="Upload Certificate Image or PDF"
                onUploaded={(res) => {
                  setCertForm({
                    ...certForm,
                    certificate_url: res.url,
                    certificate_file_type: res.fileType,
                    certificate_file_name: res.originalName,
                  });
                  onToast("success", "Certificate uploaded!");
                }}
                onError={(msg) => onToast("error", msg)}
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={certForm.is_published}
                onChange={(e) => setCertForm({ ...certForm, is_published: e.target.checked })}
                className="h-4 w-4 accent-[#8061A8]"
              />
              Published
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary rounded-full px-5 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2 text-xs font-semibold">
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                Save Certification
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Lists */}
      {subTab === "achievements" ? (
        achievements.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#8061A8]/25 bg-[#FFFDF8] p-10 text-center text-xs text-[#7B6586]">
            No achievements added yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {achievements.map((a) => (
              <div key={a.id} className="flex items-start justify-between gap-3 rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-5 shadow-sm">
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F1ECFF] text-[#8061A8]">
                    {a.certificate_file_type === "pdf" ? <FileText className="h-5 w-5" /> : <Award className="h-5 w-5" />}
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9A7BC1]">{a.category}</span>
                    <h4 className="font-serif text-base font-semibold text-[#35243D]">{a.title}</h4>
                    <p className="text-xs text-[#5E4A68]">{a.issuer}{a.event_date ? ` · ${a.event_date}` : ""}</p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(a.id);
                      setAchForm({
                        title: a.title,
                        category: a.category,
                        issuer: a.issuer,
                        event_date: a.event_date,
                        description: a.description,
                        certificate_url: a.certificate_url,
                        certificate_file_type: a.certificate_file_type,
                        certificate_file_name: a.certificate_file_name,
                        is_published: a.is_published,
                        sort_order: a.sort_order,
                      });
                      setShowForm(true);
                    }}
                    className="rounded-full p-2 text-[#8061A8] hover:bg-[#F1ECFF]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAchievement(a.id, a.title)}
                    className="rounded-full p-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : certifications.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#8061A8]/25 bg-[#FFFDF8] p-10 text-center text-xs text-[#7B6586]">
          No certifications added yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {certifications.map((c) => (
            <div key={c.id} className="flex items-start justify-between gap-3 rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-5 shadow-sm">
              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FBEFF4] text-[#8061A8]">
                  <BadgeCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-serif text-base font-semibold text-[#35243D]">{c.title}</h4>
                  <p className="text-xs text-[#5E4A68]">{c.issuer}{c.issue_date ? ` · ${c.issue_date}` : ""}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(c.id);
                    setCertForm({
                      title: c.title,
                      issuer: c.issuer,
                      issue_date: c.issue_date,
                      credential_id: c.credential_id,
                      credential_url: c.credential_url,
                      description: c.description,
                      certificate_url: c.certificate_url,
                      certificate_file_type: c.certificate_file_type,
                      certificate_file_name: c.certificate_file_name,
                      is_published: c.is_published,
                      sort_order: c.sort_order,
                    });
                    setShowForm(true);
                  }}
                  className="rounded-full p-2 text-[#8061A8] hover:bg-[#F1ECFF]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCertification(c.id, c.title)}
                  className="rounded-full p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
