"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Save, X } from "lucide-react";
import type { Profile } from "@/types/portfolio";

interface AboutTabProps {
  profile: Profile | null;
  onSave: (next: Profile) => Promise<void>;
}

export function AboutTab({ profile, onSave }: AboutTabProps) {
  const [form, setForm] = useState<Profile | null>(profile);
  const [newStrength, setNewStrength] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  if (!form) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#8061A8]" />
      </div>
    );
  }

  const addStrength = () => {
    const trimmed = newStrength.trim();
    if (!trimmed) return;
    if (form.about_strengths.includes(trimmed)) {
      setNewStrength("");
      return;
    }
    setForm({ ...form, about_strengths: [...form.about_strengths, trimmed] });
    setNewStrength("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-6 shadow-sm sm:p-8"
    >
      <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
        Manage About Me Content
      </h3>
      <p className="mt-1 text-xs text-[#5E4A68]">
        Edit your biography, academic narrative, technical curiosity, career goals, and strengths.
      </p>

      <div className="mt-6 grid gap-5">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
            Who I Am
          </label>
          <textarea
            rows={3}
            value={form.about_who_i_am}
            onChange={(e) => setForm({ ...form, about_who_i_am: e.target.value })}
            className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
              Educational Background Summary
            </label>
            <textarea
              rows={4}
              value={form.about_education_summary}
              onChange={(e) =>
                setForm({ ...form, about_education_summary: e.target.value })
              }
              className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
              Interest in Technology
            </label>
            <textarea
              rows={4}
              value={form.about_tech_interest}
              onChange={(e) =>
                setForm({ ...form, about_tech_interest: e.target.value })
              }
              className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
              Career Goals
            </label>
            <textarea
              rows={4}
              value={form.about_career_goals}
              onChange={(e) =>
                setForm({ ...form, about_career_goals: e.target.value })
              }
              className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
              Passion for Learning &amp; Building
            </label>
            <textarea
              rows={4}
              value={form.about_passion}
              onChange={(e) => setForm({ ...form, about_passion: e.target.value })}
              className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-[#35243D]">
            Professional Strengths
          </label>
          <div className="mb-3 flex flex-wrap gap-2">
            {form.about_strengths.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F1ECFF] px-3.5 py-1.5 text-xs font-medium text-[#35243D]"
              >
                {s}
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      about_strengths: form.about_strengths.filter((x) => x !== s),
                    })
                  }
                  aria-label={`Remove ${s}`}
                  className="text-[#8061A8] hover:text-rose-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newStrength}
              onChange={(e) => setNewStrength(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addStrength();
                }
              }}
              placeholder="Add a strength (e.g., Problem Solving)"
              className="flex-1 rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2 text-sm text-[#35243D]"
            />
            <button
              type="button"
              onClick={addStrength}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>
      </div>

      <div className="mt-7 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save About Me
        </button>
      </div>
    </form>
  );
}
