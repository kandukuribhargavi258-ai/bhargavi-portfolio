"use client";

import { useState } from "react";
import { GraduationCap, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { EDUCATION_LEVELS } from "@/lib/constants";
import type { Education, EducationLevel } from "@/types/portfolio";

interface EducationTabProps {
  items: Education[];
  onRefresh: () => Promise<void>;
  onToast: (type: "success" | "error", msg: string) => void;
}

const EMPTY_FORM = {
  level: "undergraduate" as EducationLevel,
  qualification: "",
  institution_name: "",
  board_or_university: "",
  branch_or_stream: "",
  passing_year: "",
  expected_graduation: "",
  first_year_result: "",
  second_year_result: "",
  marks_obtained: "",
  max_marks: "",
  percentage: "",
  cgpa: "",
  backlogs: "",
  grade_or_notes: "",
  sort_order: 1,
  is_published: true,
};

export function EducationTab({ items, onRefresh, onToast }: EducationTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: items.length + 1 });
    setShowForm(true);
  };

  const openEdit = (item: Education) => {
    setEditingId(item.id);
    setForm({
      level: item.level,
      qualification: item.qualification,
      institution_name: item.institution_name,
      board_or_university: item.board_or_university,
      branch_or_stream: item.branch_or_stream,
      passing_year: item.passing_year,
      expected_graduation: item.expected_graduation,
      first_year_result: item.first_year_result,
      second_year_result: item.second_year_result,
      marks_obtained: item.marks_obtained,
      max_marks: item.max_marks,
      percentage: item.percentage,
      cgpa: item.cgpa,
      backlogs: item.backlogs,
      grade_or_notes: item.grade_or_notes,
      sort_order: item.sort_order,
      is_published: item.is_published,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/education/${editingId}`
        : "/api/admin/education";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast("error", data.error || "Unable to save education entry.");
        return;
      }
      onToast("success", editingId ? "Education record updated!" : "Education record added!");
      setShowForm(false);
      await onRefresh();
    } catch {
      onToast("error", "Network error saving education record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete education record "${name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/education/${id}`, { method: "DELETE" });
      if (!res.ok) {
        onToast("error", "Failed to delete education entry.");
        return;
      }
      onToast("success", "Education record deleted.");
      await onRefresh();
    } catch {
      onToast("error", "Network error deleting record.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
            Education &amp; Academic Results
          </h3>
          <p className="text-xs text-[#5E4A68]">
            Manage school (10th), intermediate (11th &amp; 12th), and undergraduate records.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add Education Entry
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#8061A8]/22 bg-[#FFFDF8] p-6 shadow-md"
        >
          <div className="mb-5 flex items-center justify-between">
            <h4 className="font-serif text-xl font-semibold text-[#35243D]">
              {editingId ? "Edit Education Record" : "New Education Record"}
            </h4>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full bg-[#F1ECFF] p-2 text-[#35243D]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Education Level *
              </label>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value as EducationLevel })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              >
                {EDUCATION_LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Qualification *
              </label>
              <input
                type="text"
                required
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="e.g., 10th Class (SSC), Intermediate, B.Tech"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Institution / College / School *
              </label>
              <input
                type="text"
                required
                value={form.institution_name}
                onChange={(e) => setForm({ ...form, institution_name: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Board / University
              </label>
              <input
                type="text"
                value={form.board_or_university}
                onChange={(e) => setForm({ ...form, board_or_university: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Branch / Stream (e.g., MPC, Computer Science)
              </label>
              <input
                type="text"
                value={form.branch_or_stream}
                onChange={(e) => setForm({ ...form, branch_or_stream: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Passing Year
              </label>
              <input
                type="text"
                value={form.passing_year}
                onChange={(e) => setForm({ ...form, passing_year: e.target.value })}
                placeholder="e.g., 2022, 2024"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Expected Graduation (if ongoing)
              </label>
              <input
                type="text"
                value={form.expected_graduation}
                onChange={(e) => setForm({ ...form, expected_graduation: e.target.value })}
                placeholder="e.g., 2028"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Marks Obtained
              </label>
              <input
                type="text"
                value={form.marks_obtained}
                onChange={(e) => setForm({ ...form, marks_obtained: e.target.value })}
                placeholder="e.g., 565"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Maximum Marks
              </label>
              <input
                type="text"
                value={form.max_marks}
                onChange={(e) => setForm({ ...form, max_marks: e.target.value })}
                placeholder="e.g., 600"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Percentage
              </label>
              <input
                type="text"
                value={form.percentage}
                onChange={(e) => setForm({ ...form, percentage: e.target.value })}
                placeholder="e.g., 94.17%"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                CGPA
              </label>
              <input
                type="text"
                value={form.cgpa}
                onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                placeholder="e.g., 6.99"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Backlogs
              </label>
              <input
                type="text"
                value={form.backlogs}
                onChange={(e) => setForm({ ...form, backlogs: e.target.value })}
                placeholder="e.g., 0"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                1st Year Result (Intermediate)
              </label>
              <input
                type="text"
                value={form.first_year_result}
                onChange={(e) => setForm({ ...form, first_year_result: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                2nd Year Result (Intermediate)
              </label>
              <input
                type="text"
                value={form.second_year_result}
                onChange={(e) => setForm({ ...form, second_year_result: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Sort Order (1 = top)
              </label>
              <input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) =>
                  setForm({ ...form, sort_order: Number(e.target.value) || 0 })
                }
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-[#35243D]">
                Grades / Additional Notes
              </label>
              <textarea
                rows={2}
                value={form.grade_or_notes}
                onChange={(e) => setForm({ ...form, grade_or_notes: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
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
              Published on public portfolio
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
                {editingId ? "Update Record" : "Save Record"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F1ECFF] text-[#8061A8]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-serif text-lg font-semibold text-[#35243D]">
                    {item.institution_name}
                  </h4>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      item.is_published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {item.is_published ? "Published" : "Hidden"}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#8061A8]">
                  {item.qualification}
                  {item.branch_or_stream ? ` · ${item.branch_or_stream}` : ""}
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#5E4A68]">
                  {item.expected_graduation ? (
                    <span>Grad: {item.expected_graduation}</span>
                  ) : null}
                  {item.passing_year ? <span>Year: {item.passing_year}</span> : null}
                  {item.cgpa ? <span>CGPA: {item.cgpa}</span> : null}
                  {item.backlogs !== "" ? <span>Backlogs: {item.backlogs}</span> : null}
                  {item.marks_obtained ? (
                    <span>
                      Marks: {item.marks_obtained}
                      {item.max_marks ? ` / ${item.max_marks}` : ""}
                    </span>
                  ) : null}
                  {item.percentage ? <span>Percentage: {item.percentage}</span> : null}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id, item.institution_name)}
                aria-label="Delete education entry"
                className="rounded-full border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
