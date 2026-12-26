"use client";

import { motion } from "framer-motion";
import {
  ArrowDownRight,
  Download,
  GraduationCap,
  Mail,
  Sparkles,
} from "lucide-react";
import { DEFAULT_PROFILE_PHOTO } from "@/lib/constants";
import type { Education, Profile, ResumeData } from "@/types/portfolio";

interface HeroSectionProps {
  profile: Profile;
  resume: ResumeData;
  undergrad?: Education;
}

export function HeroSection({ profile, resume, undergrad }: HeroSectionProps) {
  const hasResume = Boolean(resume.file_url);
  const downloadUrl = hasResume
    ? resume.file_url.startsWith("/api/uploads/")
      ? `${resume.file_url}?download=1`
      : resume.file_url
    : "#resume";

  const photoSrc = profile.profile_photo_url || DEFAULT_PROFILE_PHOTO;

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden bg-[#FFFDF8] pt-28 pb-20 sm:pt-32 lg:pt-28"
    >
      {/* Subtle animated ambient background */}
      <div className="pointer-events-none absolute inset-0 bg-soft-dots opacity-45" />
      <div className="pointer-events-none absolute -top-28 -left-24 h-[28rem] w-[28rem] rounded-full bg-[#F1ECFF] opacity-85 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#F5DCE7] opacity-75 blur-3xl animate-float-reverse" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-96 rounded-full bg-[#E5DCFF]/45 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Text Column */}
        <div className="order-2 text-center lg:order-1 lg:col-span-7 lg:text-left">
          {profile.availability_label ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#8061A8]/18 bg-[#FFFDF8]/85 px-4 py-1.5 text-xs font-medium text-[#5E4A68] shadow-sm backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#9A7BC1] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#8061A8]" />
              </span>
              {profile.availability_label}
            </motion.div>
          ) : null}

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="font-mono text-xs uppercase tracking-[0.26em] text-[#9A7BC1]"
          >
            Hello, I&apos;m
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#35243D] sm:text-5xl lg:text-[4rem]"
          >
            {profile.full_name}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-4 text-base font-medium text-[#8061A8] sm:text-lg lg:text-xl"
          >
            {profile.headline}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-[#5E4A68] sm:text-base lg:mx-0"
          >
            {profile.short_intro}
          </motion.p>

          {/* Primary Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start"
          >
            {hasResume ? (
              <a
                href={downloadUrl}
                download
                className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                Download Resume
              </a>
            ) : (
              <a
                href="#resume"
                className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                Download Resume
              </a>
            )}
            <a
              href="#projects"
              className="btn-secondary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              Explore My Projects
              <ArrowDownRight className="h-4 w-4 text-[#8061A8]" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-transparent px-5 py-3 text-sm font-semibold text-[#35243D] transition-colors hover:border-[#8061A8]/18 hover:bg-[#F5DCE7]/55"
            >
              <Mail className="h-4 w-4 text-[#8061A8]" />
              Contact Me
            </a>
          </motion.div>

          {/* Verified Academic Quick Strip */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.42 }}
            className="mx-auto mt-12 grid max-w-xl grid-cols-3 divide-x divide-[#8061A8]/14 rounded-3xl border border-[#8061A8]/14 bg-[#FFFDF8]/80 px-2 py-4 shadow-sm backdrop-blur-md lg:mx-0"
          >
            <div className="px-3 text-center lg:text-left lg:pl-5">
              <p className="font-serif text-xl font-semibold text-[#35243D] sm:text-2xl">
                {undergrad?.expected_graduation || "2028"}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#9A7BC1]">
                Graduation
              </p>
            </div>
            <div className="px-3 text-center lg:text-left lg:pl-5">
              <p className="font-serif text-xl font-semibold text-[#35243D] sm:text-2xl">
                {undergrad?.cgpa || "6.99"}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#9A7BC1]">
                Current CGPA
              </p>
            </div>
            <div className="px-3 text-center lg:text-left lg:pl-5">
              <p className="font-serif text-xl font-semibold text-[#35243D] sm:text-2xl">
                {undergrad?.backlogs !== undefined && undergrad?.backlogs !== ""
                  ? undergrad.backlogs
                  : "0"}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#9A7BC1]">
                Backlogs
              </p>
            </div>
          </motion.div>
        </div>

        {/* Profile Visual Column */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 flex justify-center lg:order-2 lg:col-span-5"
        >
          <div className="relative w-full max-w-[23rem] sm:max-w-[25rem]">
            {/* Decorative soft tilted backdrop frame */}
            <div className="absolute -inset-3 -rotate-3 rounded-[2.6rem] bg-gradient-to-br from-[#F1ECFF] via-[#F5DCE7]/80 to-[#FFFDF8] border border-[#8061A8]/14 shadow-lg shadow-[#8061A8]/10" />

            {/* Main photo card */}
            <div className="relative overflow-hidden rounded-[2.3rem] border-2 border-[#FFFDF8] bg-[#FFFDF8] shadow-2xl shadow-[#35243D]/12">
              <div className="aspect-square w-full overflow-hidden bg-gradient-to-br from-[#F1ECFF] to-[#F5DCE7]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoSrc}
                  alt={profile.full_name}
                  className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
            </div>

            {/* Subtle floating college badge */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              className="glass-card absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl px-4 py-3 sm:-left-6"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8061A8] to-[#9A7BC1] text-[#FFFDF8]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-[#35243D]">Computer Science</p>
                <p className="text-[11px] text-[#5E4A68]">HITAM · Hyderabad</p>
              </div>
            </motion.div>

            {/* Delicate corner sparkle pill */}
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              className="glass-card absolute -top-4 -right-2 flex h-12 w-12 items-center justify-center rounded-2xl text-[#8061A8] sm:-right-4"
              aria-hidden="true"
            >
              <Sparkles className="h-5 w-5" />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
