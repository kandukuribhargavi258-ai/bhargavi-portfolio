"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { PROFICIENCY_LABELS, SKILL_CATEGORIES } from "@/lib/constants";
import type { Skill, SkillCategory } from "@/types/portfolio";

interface SkillsTabProps {
  items: Skill[];
  onRefresh: () => Promise<void>;
  onToast: (type: "success" | "error", msg: string) => void;
}

const EMPTY_FORM = {
  name: "",
  category: "Programming Languages" as SkillCategory,
  proficiency: 70,
  proficiency_label: "Intermediate",
  sort_order: 0,
  is_published: true,
};

export function SkillsTab({ items, onRefresh, onToast }: SkillsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openCreate = (presetCat?: SkillCategory) => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: presetCat ?? "Programming Languages" });
    setShowForm(true);
  };

  const openEdit = (item: Skill) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      proficiency: item.proficiency,
      proficiency_label: item.proficiency_label,
      sort_order: item.sort_order,
      is_published: item.is_published,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/skills/${editingId}` : "/api/admin/skills";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast("error", data.error || "Unable to save skill.");
        return;
      }
      onToast("success", editingId ? "Skill updated!" : "Skill added!");
      setShowForm(false);
      await onRefresh();
    } catch {
      onToast("error", "Network error saving skill.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete skill "${name}"?`)) return;
    const res = await fetch(`/api/admin/skills/${id}`, { method: "DELETE" });
    if (!res.ok) {
      onToast("error", "Failed to delete skill.");
      return;
    }
    onToast("success", "Skill removed.");
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
            Manage Technical Skills
          </h3>
          <p className="text-xs text-[#5E4A68]">
            Add your real skills across the 6 portfolio categories and adjust proficiency levels.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreate()}
          className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add Skill
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#8061A8]/22 bg-[#FFFDF8] p-6 shadow-md"
        >
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-serif text-xl font-semibold text-[#35243D]">
              {editingId ? "Edit Skill" : "New Skill"}
            </h4>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full bg-[#F1ECFF] p-2 text-[#35243D]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Skill Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Java, React, SQL"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as SkillCategory })
                }
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Level Label
              </label>
              <select
                value={form.proficiency_label}
                onChange={(e) =>
                  setForm({ ...form, proficiency_label: e.target.value })
                }
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              >
                {PROFICIENCY_LABELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Proficiency ({form.proficiency}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.proficiency}
                onChange={(e) =>
                  setForm({ ...form, proficiency: Number(e.target.value) })
                }
                className="mt-2.5 w-full accent-[#8061A8]"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#35243D]">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                className="h-4 w-4 rounded accent-[#8061A8]"
              />
              Visible on public portfolio
            </label>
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
                {editingId ? "Update Skill" : "Save Skill"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        {SKILL_CATEGORIES.map((category) => {
          const catSkills = items.filter((s) => s.category === category);
          return (
            <div
              key={category}
              className="rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-5 shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h4 className="font-serif text-lg font-semibold text-[#35243D]">
                    {category}
                  </h4>
                  <p className="text-[11px] text-[#9A7BC1]">
                    {catSkills.length} {catSkills.length === 1 ? "skill" : "skills"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openCreate(category)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F1ECFF] px-3 py-1 text-[11px] font-semibold text-[#8061A8] hover:bg-[#E5DCFF]"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>

              {catSkills.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#8061A8]/20 py-4 text-center text-xs text-[#7B6586]">
                  No skills added yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {catSkills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-[#F7F3FF]/70 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-[#35243D]">
                            {skill.name}
                          </span>
                          {!skill.is_published ? (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-semibold text-amber-700">
                              Hidden
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5DCFF]">
                            <div
                              className="h-full rounded-full bg-[#8061A8]"
                              style={{ width: `${skill.proficiency}%` }}
                            />
                          </div>
                          <span className="font-mono text-[10px] text-[#8061A8]">
                            {skill.proficiency}%
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(skill)}
                          aria-label="Edit skill"
                          className="rounded-full p-1.5 text-[#8061A8] hover:bg-[#E5DCFF]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(skill.id, skill.name)}
                          aria-label="Delete skill"
                          className="rounded-full p-1.5 text-rose-600 hover:bg-rose-50"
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
        })}
      </div>
    </div>
  );
}
