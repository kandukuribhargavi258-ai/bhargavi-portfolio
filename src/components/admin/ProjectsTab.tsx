"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  FolderGit2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { PROJECT_STATUSES } from "@/lib/constants";
import type { Project, ProjectStatus } from "@/types/portfolio";
import { FileUploader } from "./FileUploader";

interface ProjectsTabProps {
  items: Project[];
  onRefresh: () => Promise<void>;
  onToast: (type: "success" | "error", msg: string) => void;
}

const EMPTY_FORM = {
  title: "",
  short_description: "",
  description: "",
  thumbnail_url: "",
  screenshots: [] as string[],
  technologies: [] as string[],
  github_url: "",
  live_demo_url: "",
  status: "In Progress" as ProjectStatus,
  featured: false,
  is_published: false,
  sort_order: 0,
};

export function ProjectsTab({ items, onRefresh, onToast }: ProjectsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [techInput, setTechInput] = useState("");
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: items.length + 1 });
    setTechInput("");
    setShowForm(true);
  };

  const openEdit = (p: Project) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      short_description: p.short_description,
      description: p.description,
      thumbnail_url: p.thumbnail_url,
      screenshots: [...p.screenshots],
      technologies: [...p.technologies],
      github_url: p.github_url,
      live_demo_url: p.live_demo_url,
      status: p.status,
      featured: p.featured,
      is_published: p.is_published,
      sort_order: p.sort_order,
    });
    setTechInput("");
    setShowForm(true);
  };

  const addTech = () => {
    const trimmed = techInput.trim();
    if (!trimmed) return;
    if (!form.technologies.includes(trimmed)) {
      setForm({ ...form, technologies: [...form.technologies, trimmed] });
    }
    setTechInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/projects/${editingId}` : "/api/admin/projects";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast("error", data.error || "Unable to save project.");
        return;
      }
      onToast("success", editingId ? "Project updated!" : "Project created!");
      setShowForm(false);
      await onRefresh();
    } catch {
      onToast("error", "Network error saving project.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: Project) => {
    const res = await fetch(`/api/admin/projects/${p.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: !p.is_published }),
    });
    if (!res.ok) {
      onToast("error", "Unable to update publish status.");
      return;
    }
    onToast("success", !p.is_published ? "Project published live!" : "Project moved to draft.");
    await onRefresh();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete project "${title}"?`)) return;
    const res = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    if (!res.ok) {
      onToast("error", "Failed to delete project.");
      return;
    }
    onToast("success", "Project deleted.");
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
            Manage Projects
          </h3>
          <p className="text-xs text-[#5E4A68]">
            Create projects with thumbnails, multiple screenshots, tech stacks, and publish controls.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#8061A8]/22 bg-[#FFFDF8] p-6 shadow-md"
        >
          <div className="mb-5 flex items-center justify-between">
            <h4 className="font-serif text-xl font-semibold text-[#35243D]">
              {editingId ? "Edit Project" : "New Project"}
            </h4>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full bg-[#F1ECFF] p-2 text-[#35243D]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Completion Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ProjectStatus })
                }
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Short Summary (Card Preview)
              </label>
              <input
                type="text"
                value={form.short_description}
                onChange={(e) =>
                  setForm({ ...form, short_description: e.target.value })
                }
                placeholder="One-line summary shown on project cards"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Full Description *
              </label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                GitHub Repository URL
              </label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Live Demo URL
              </label>
              <input
                type="url"
                value={form.live_demo_url}
                onChange={(e) => setForm({ ...form, live_demo_url: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* Thumbnail Upload */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Project Thumbnail
              </label>
              {form.thumbnail_url ? (
                <div className="relative mb-2 aspect-[16/9] overflow-hidden rounded-2xl border border-[#8061A8]/16">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.thumbnail_url}
                    alt="Thumbnail preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, thumbnail_url: "" })}
                    className="absolute top-2 right-2 rounded-full bg-[#35243D]/80 p-1.5 text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}
              <FileUploader
                folder="projects"
                accept="image/jpeg,image/png,image/webp,image/gif"
                label="Upload Thumbnail"
                hint="Image"
                onUploaded={(res) => {
                  setForm({ ...form, thumbnail_url: res.url });
                  onToast("success", "Thumbnail uploaded!");
                }}
                onError={(msg) => onToast("error", msg)}
              />
            </div>

            {/* Screenshots Upload */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Additional Screenshots ({form.screenshots.length})
              </label>
              {form.screenshots.length > 0 ? (
                <div className="mb-2 flex flex-wrap gap-2">
                  {form.screenshots.map((url) => (
                    <div
                      key={url}
                      className="relative h-14 w-20 overflow-hidden rounded-xl border border-[#8061A8]/16"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="Screenshot" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            screenshots: form.screenshots.filter((s) => s !== url),
                          })
                        }
                        className="absolute top-0.5 right-0.5 rounded-full bg-[#35243D]/85 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              <FileUploader
                folder="projects"
                accept="image/jpeg,image/png,image/webp,image/gif"
                label="Add Screenshot"
                onUploaded={(res) => {
                  setForm({
                    ...form,
                    screenshots: [...form.screenshots, res.url],
                  });
                  onToast("success", "Screenshot added!");
                }}
                onError={(msg) => onToast("error", msg)}
              />
            </div>

            {/* Technologies */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Technologies Used
              </label>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {form.technologies.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F1ECFF] px-3 py-1 font-mono text-[11px] text-[#8061A8]"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          technologies: form.technologies.filter((x) => x !== t),
                        })
                      }
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTech();
                    }
                  }}
                  placeholder="Type a technology and press Enter"
                  className="flex-1 rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={addTech}
                  className="btn-secondary rounded-full px-4 py-2 text-xs font-semibold"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#35243D]">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#8061A8]"
                />
                Publish publicly
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#35243D]">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#8061A8]"
                />
                Mark as Featured
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary rounded-full px-5 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2 text-xs font-semibold disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                {editingId ? "Update Project" : "Create Project"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#8061A8]/25 bg-[#FFFDF8] p-12 text-center">
          <FolderGit2 className="mx-auto mb-3 h-9 w-9 text-[#9A7BC1]" />
          <p className="font-serif text-xl font-semibold text-[#35243D]">
            No projects added yet
          </p>
          <p className="mt-1 text-xs text-[#5E4A68]">
            Click &ldquo;Add Project&rdquo; above to showcase your work with images and links.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-5 shadow-sm"
            >
              <div className="flex gap-4">
                {p.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.thumbnail_url}
                    alt={p.title}
                    className="h-20 w-24 shrink-0 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl bg-[#F1ECFF] text-[#8061A8]">
                    <FolderGit2 className="h-6 w-6" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        p.is_published
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {p.is_published ? "Published" : "Draft"}
                    </span>
                    <span className="rounded-full bg-[#F1ECFF] px-2.5 py-0.5 text-[10px] font-medium text-[#8061A8]">
                      {p.status}
                    </span>
                  </div>
                  <h4 className="mt-1.5 truncate font-serif text-lg font-semibold text-[#35243D]">
                    {p.title}
                  </h4>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#5E4A68]">
                    {p.short_description || p.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#8061A8]/10 pt-3">
                <button
                  type="button"
                  onClick={() => togglePublish(p)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#8061A8]/20 px-3.5 py-1.5 text-xs font-semibold text-[#35243D] hover:bg-[#F1ECFF]"
                >
                  {p.is_published ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Unpublish
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Publish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id, p.title)}
                  aria-label="Delete project"
                  className="rounded-full border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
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
