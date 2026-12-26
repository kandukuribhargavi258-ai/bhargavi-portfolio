"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { DEFAULT_PROFILE_PHOTO } from "@/lib/constants";
import type { Profile } from "@/types/portfolio";
import { FileUploader } from "./FileUploader";

interface ProfileTabProps {
  profile: Profile | null;
  onSave: (next: Profile) => Promise<void>;
  onToast: (type: "success" | "error", msg: string) => void;
}

export function ProfileTab({ profile, onSave, onToast }: ProfileTabProps) {
  const [form, setForm] = useState<Profile | null>(profile);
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Photo Card */}
        <div className="rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-6 shadow-sm lg:col-span-4">
          <h3 className="font-serif text-xl font-semibold text-[#35243D]">
            Profile Photo
          </h3>
          <p className="mt-1 text-xs text-[#5E4A68]">
            Upload your portrait photo to replace the editorial placeholder.
          </p>
          <div className="mx-auto my-5 aspect-square w-52 overflow-hidden rounded-[2rem] border border-[#8061A8]/18 bg-[#F1ECFF]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.profile_photo_url || DEFAULT_PROFILE_PHOTO}
              alt="Profile preview"
              className="h-full w-full object-cover"
            />
          </div>
          <FileUploader
            folder="profile"
            accept="image/jpeg,image/png,image/webp,image/gif"
            label="Upload Photo"
            hint="Max 5MB"
            onUploaded={(res) => {
              setForm({ ...form, profile_photo_url: res.url });
              onToast("success", "Photo uploaded! Click Save Profile Changes to publish.");
            }}
            onError={(msg) => onToast("error", msg)}
          />
          {form.profile_photo_url && form.profile_photo_url !== DEFAULT_PROFILE_PHOTO ? (
            <button
              type="button"
              onClick={() => setForm({ ...form, profile_photo_url: DEFAULT_PROFILE_PHOTO })}
              className="mt-3 w-full text-center text-xs font-medium text-[#7B6586] hover:text-rose-600"
            >
              Reset to default placeholder
            </button>
          ) : null}
        </div>

        {/* Identity & Contact Fields — Strictly NO LinkedIn */}
        <div className="rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8] p-6 shadow-sm lg:col-span-8">
          <h3 className="font-serif text-xl font-semibold text-[#35243D]">
            Identity &amp; Contact Information
          </h3>
          <p className="mt-1 text-xs text-[#5E4A68]">
            Updates your Hero section, Footer, and Contact details immediately.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Professional Headline *
              </label>
              <input
                type="text"
                required
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Hero Short Introduction
              </label>
              <textarea
                rows={3}
                value={form.short_intro}
                onChange={(e) => setForm({ ...form, short_intro: e.target.value })}
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Availability Badge
              </label>
              <input
                type="text"
                value={form.availability_label}
                onChange={(e) => setForm({ ...form, availability_label: e.target.value })}
                placeholder="Open to Internships & Collaborations"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Hyderabad, India"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Public Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                Contact Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 XXXXX XXXXX"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#35243D]">
                GitHub Profile URL
              </label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                placeholder="https://github.com/your-username"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#35243D]"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Profile Changes
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
