"use client";

import { motion } from "framer-motion";
import { Award, BookOpen, Calendar, GraduationCap, School } from "lucide-react";
import type { Education } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

const LEVEL_META = {
  undergraduate: {
    label: "Undergraduate Education",
    icon: GraduationCap,
    accent: "from-[#8061A8] to-[#9A7BC1]",
  },
  intermediate: {
    label: "Intermediate Education",
    icon: BookOpen,
    accent: "from-[#9A7BC1] to-[#B798DB]",
  },
  school: {
    label: "School Education",
    icon: School,
    accent: "from-[#A77CA8] to-[#D49EB8]",
  },
  other: {
    label: "Academic Qualification",
    icon: Award,
    accent: "from-[#8061A8] to-[#9A7BC1]",
  },
} as const;

export function EducationSection({ education }: { education: Education[] }) {
  return (
    <section id="education" className="relative bg-[#FFFDF8] py-24 sm:py-28">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Academic Journey"
          title="Education"
          italicAccent="timeline"
          description="Verified academic milestones from secondary school through my ongoing Computer Science undergraduate degree."
        />

        {education.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 text-center text-sm text-[#5E4A68]">
            Education records will appear here once added from the Admin Dashboard.
          </div>
        ) : (
          <div className="relative">
            {/* Vertical Timeline Line */}
            <div
              className="absolute top-2 bottom-2 left-6 w-[2px] rounded-full bg-gradient-to-b from-[#8061A8] via-[#C8B6E2] to-[#F5DCE7] md:left-1/2 md:-translate-x-1/2"
              aria-hidden="true"
            />

            <div className="space-y-10">
              {education.map((item, idx) => {
                const meta = LEVEL_META[item.level] ?? LEVEL_META.other;
                const Icon = meta.icon;
                const isLeft = idx % 2 === 0;
                const yearBadge = item.expected_graduation
                  ? `Expected ${item.expected_graduation}`
                  : item.passing_year || "";

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.52, delay: idx * 0.08 }}
                    className="relative grid grid-cols-1 items-start md:grid-cols-2"
                  >
                    {/* Center node icon */}
                    <div
                      className={`absolute top-6 left-6 z-10 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-2xl bg-gradient-to-br ${meta.accent} text-[#FFFDF8] shadow-lg shadow-[#8061A8]/25 ring-4 ring-[#FFFDF8] md:left-1/2`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    {/* Card positioned alternating on desktop */}
                    <div
                      className={`pl-16 md:pl-0 ${
                        isLeft
                          ? "md:col-start-1 md:pr-12"
                          : "md:col-start-2 md:pl-12"
                      }`}
                    >
                      <article className="premium-card rounded-3xl p-6 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#9A7BC1]">
                            {meta.label}
                          </span>
                          {yearBadge ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1ECFF] px-3 py-1 text-xs font-semibold text-[#8061A8]">
                              <Calendar className="h-3.5 w-3.5" />
                              {yearBadge}
                            </span>
                          ) : null}
                        </div>

                        <h3 className="mt-3 font-serif text-xl font-semibold text-[#35243D] sm:text-2xl">
                          {item.institution_name}
                        </h3>

                        <p className="mt-1 text-sm font-medium text-[#8061A8]">
                          {item.qualification}
                          {item.branch_or_stream ? ` · ${item.branch_or_stream}` : ""}
                        </p>

                        {item.board_or_university ? (
                          <p className="mt-1 text-xs text-[#5E4A68]">
                            Board / University: {item.board_or_university}
                          </p>
                        ) : null}

                        {/* Metric pills — ONLY shows populated verified values */}
                        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {item.cgpa ? (
                            <div className="rounded-2xl bg-[#F1ECFF]/70 px-3.5 py-2.5">
                              <p className="text-[10px] font-medium uppercase tracking-wider text-[#9A7BC1]">
                                Current CGPA
                              </p>
                              <p className="mt-0.5 font-serif text-lg font-semibold text-[#35243D]">
                                {item.cgpa}
                              </p>
                            </div>
                          ) : null}

                          {item.backlogs !== "" ? (
                            <div className="rounded-2xl bg-[#FBEFF4] px-3.5 py-2.5">
                              <p className="text-[10px] font-medium uppercase tracking-wider text-[#9A7BC1]">
                                Backlogs
                              </p>
                              <p className="mt-0.5 font-serif text-lg font-semibold text-[#35243D]">
                                {item.backlogs}
                              </p>
                            </div>
                          ) : null}

                          {item.expected_graduation ? (
                            <div className="rounded-2xl bg-[#F1ECFF]/45 px-3.5 py-2.5">
                              <p className="text-[10px] font-medium uppercase tracking-wider text-[#9A7BC1]">
                                Graduation
                              </p>
                              <p className="mt-0.5 font-serif text-lg font-semibold text-[#35243D]">
                                {item.expected_graduation}
                              </p>
                            </div>
                          ) : null}

                          {item.marks_obtained || item.max_marks ? (
                            <div className="rounded-2xl bg-[#F1ECFF]/70 px-3.5 py-2.5">
                              <p className="text-[10px] font-medium uppercase tracking-wider text-[#9A7BC1]">
                                Marks
                              </p>
                              <p className="mt-0.5 font-serif text-lg font-semibold text-[#35243D]">
                                {item.marks_obtained}
                                {item.max_marks ? (
                                  <span className="text-sm font-normal text-[#5E4A68]">
                                    {" "}
                                    / {item.max_marks}
                                  </span>
                                ) : null}
                              </p>
                            </div>
                          ) : null}

                          {item.percentage ? (
                            <div className="rounded-2xl bg-[#FBEFF4] px-3.5 py-2.5">
                              <p className="text-[10px] font-medium uppercase tracking-wider text-[#9A7BC1]">
                                Percentage
                              </p>
                              <p className="mt-0.5 font-serif text-lg font-semibold text-[#35243D]">
                                {item.percentage}
                              </p>
                            </div>
                          ) : null}

                          {item.passing_year ? (
                            <div className="rounded-2xl bg-[#F1ECFF]/45 px-3.5 py-2.5">
                              <p className="text-[10px] font-medium uppercase tracking-wider text-[#9A7BC1]">
                                Passing Year
                              </p>
                              <p className="mt-0.5 font-serif text-lg font-semibold text-[#35243D]">
                                {item.passing_year}
                              </p>
                            </div>
                          ) : null}
                        </div>

                        {(item.first_year_result || item.second_year_result) ? (
                          <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#5E4A68]">
                            {item.first_year_result ? (
                              <span className="rounded-full border border-[#8061A8]/16 bg-[#FFFDF8] px-3 py-1">
                                1st Year: <strong className="text-[#35243D]">{item.first_year_result}</strong>
                              </span>
                            ) : null}
                            {item.second_year_result ? (
                              <span className="rounded-full border border-[#8061A8]/16 bg-[#FFFDF8] px-3 py-1">
                                2nd Year: <strong className="text-[#35243D]">{item.second_year_result}</strong>
                              </span>
                            ) : null}
                          </div>
                        ) : null}

                        {item.grade_or_notes ? (
                          <p className="mt-4 border-t border-[#8061A8]/10 pt-3 text-xs leading-relaxed text-[#5E4A68]">
                            {item.grade_or_notes}
                          </p>
                        ) : null}
                      </article>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
