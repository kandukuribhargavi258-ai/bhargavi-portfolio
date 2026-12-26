"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Github,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  AlertCircle,
} from "lucide-react";
import type { Profile } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

export function ContactSection({ profile }: { profile: Profile }) {
  const [form, setForm] = useState({
    sender_name: "",
    sender_email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.sender_name.trim().length < 2) {
      next.sender_name = "Please enter your name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.sender_email.trim())) {
      next.sender_email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 10) {
      next.message = "Please write at least 10 characters.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus({
          type: "error",
          text: data.error || "Unable to send your message. Please try again.",
        });
      } else {
        setStatus({
          type: "success",
          text: data.message || "Thank you for reaching out! Your message has been sent.",
        });
        setForm({ sender_name: "", sender_email: "", subject: "", message: "" });
        setErrors({});
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error. Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="section-gradient-blush relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Contact"
          title="Let's start a"
          italicAccent="conversation"
          description="Interested in collaborating, offering an internship opportunity, or simply saying hello? Send a message below."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Info Column — Strictly NO LinkedIn */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col justify-between gap-6 lg:col-span-5"
          >
            <div className="glass-card rounded-[2rem] p-7 sm:p-8">
              <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
                Contact Details
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E4A68]">
                I&apos;m happy to connect regarding software development internships, academic collaborations, and exciting learning opportunities.
              </p>

              <div className="mt-7 space-y-4">
                <div className="flex items-start gap-4 rounded-2xl bg-[#FFFDF8]/85 p-4 ring-1 ring-[#8061A8]/12">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1ECFF] text-[#8061A8]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7BC1]">
                      Email
                    </p>
                    {profile.email ? (
                      <a
                        href={`mailto:${profile.email}`}
                        className="mt-0.5 block truncate text-sm font-medium text-[#35243D] hover:text-[#8061A8]"
                      >
                        {profile.email}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm text-[#7B6586]">
                        Available via the message form
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl bg-[#FFFDF8]/85 p-4 ring-1 ring-[#8061A8]/12">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBEFF4] text-[#8061A8]">
                    <Github className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7BC1]">
                      GitHub
                    </p>
                    {profile.github_url ? (
                      <a
                        href={profile.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block truncate text-sm font-medium text-[#35243D] hover:text-[#8061A8]"
                      >
                        {profile.github_url.replace(/^https?:\/\//, "")}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm text-[#7B6586]">
                        Profile link coming soon
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl bg-[#FFFDF8]/85 p-4 ring-1 ring-[#8061A8]/12">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1ECFF] text-[#8061A8]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7BC1]">
                      Contact Number
                    </p>
                    {profile.phone ? (
                      <a
                        href={`tel:${profile.phone}`}
                        className="mt-0.5 block text-sm font-medium text-[#35243D] hover:text-[#8061A8]"
                      >
                        {profile.phone}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm text-[#7B6586]">
                        Shared upon request
                      </p>
                    )}
                  </div>
                </div>

                {profile.location ? (
                  <div className="flex items-start gap-4 rounded-2xl bg-[#FFFDF8]/85 p-4 ring-1 ring-[#8061A8]/12">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBEFF4] text-[#8061A8]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7BC1]">
                        Location
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-[#35243D]">
                        {profile.location}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </motion.div>

          {/* Contact Form Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-card rounded-[2rem] p-7 sm:p-9"
            >
              <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
                Send a Message
              </h3>
              <p className="mt-1.5 text-sm text-[#5E4A68]">
                Every message is securely saved and delivered straight to my admin inbox.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-semibold text-[#35243D]"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.sender_name}
                    onChange={(e) => {
                      setForm({ ...form, sender_name: e.target.value });
                      if (errors.sender_name) setErrors({ ...errors, sender_name: "" });
                    }}
                    placeholder="Enter your full name"
                    className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#35243D] placeholder:text-[#9A7BC1]/70 focus:border-[#8061A8] focus:outline-none focus:ring-2 focus:ring-[#8061A8]/20"
                  />
                  {errors.sender_name ? (
                    <p className="mt-1 text-xs text-rose-600">{errors.sender_name}</p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-semibold text-[#35243D]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.sender_email}
                    onChange={(e) => {
                      setForm({ ...form, sender_email: e.target.value });
                      if (errors.sender_email) setErrors({ ...errors, sender_email: "" });
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#35243D] placeholder:text-[#9A7BC1]/70 focus:border-[#8061A8] focus:outline-none focus:ring-2 focus:ring-[#8061A8]/20"
                  />
                  {errors.sender_email ? (
                    <p className="mt-1 text-xs text-rose-600">{errors.sender_email}</p>
                  ) : null}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-xs font-semibold text-[#35243D]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Internship inquiry, project collaboration, or hello"
                  className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#35243D] placeholder:text-[#9A7BC1]/70 focus:border-[#8061A8] focus:outline-none focus:ring-2 focus:ring-[#8061A8]/20"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-semibold text-[#35243D]"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => {
                    setForm({ ...form, message: e.target.value });
                    if (errors.message) setErrors({ ...errors, message: "" });
                  }}
                  placeholder="Write your message here…"
                  className="w-full resize-none rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#35243D] placeholder:text-[#9A7BC1]/70 focus:border-[#8061A8] focus:outline-none focus:ring-2 focus:ring-[#8061A8]/20"
                />
                {errors.message ? (
                  <p className="mt-1 text-xs text-rose-600">{errors.message}</p>
                ) : null}
              </div>

              {status ? (
                <div
                  role="status"
                  className={`mt-5 flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm ${
                    status.type === "success"
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border border-rose-200 bg-rose-50 text-rose-700"
                  }`}
                >
                  {status.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{status.text}</span>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold disabled:opacity-60 sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
