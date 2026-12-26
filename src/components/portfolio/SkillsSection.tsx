"use client";

import { motion } from "framer-motion";
import { Code2, Database, Layers, Layout, Server, Wrench } from "lucide-react";
import { SKILL_CATEGORIES } from "@/lib/constants";
import type { Skill, SkillCategory } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

const CATEGORY_ICON: Record<SkillCategory, typeof Code2> = {
  "Programming Languages": Code2,
  "Frontend Development": Layout,
  "Backend Development": Server,
  Databases: Database,
  "Developer Tools": Wrench,
  "Other Technical Skills": Layers,
};

export function SkillsSection({ skills }: { skills: Skill[] }) {
  const grouped = new Map<SkillCategory, Skill[]>();
  SKILL_CATEGORIES.forEach((cat) => grouped.set(cat, []));
  skills.forEach((skill) => {
    const existing = grouped.get(skill.category);
    if (existing) existing.push(skill);
  });

  return (
    <section
      id="skills"
      className="section-gradient-blush relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Capabilities"
          title="Technical"
          italicAccent="skills"
          description="Organized across core software development disciplines. Every skill and proficiency level is managed directly from the private admin dashboard."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICON[category];
            const items = grouped.get(category) ?? [];

            return (
              <motion.article
                key={category}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.48, delay: idx * 0.05 }}
                className="premium-card flex flex-col rounded-3xl p-6 sm:p-7"
              >
                <div className="mb-5 flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F1ECFF] to-[#F5DCE7] text-[#8061A8]">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold leading-snug text-[#35243D]">
                      {category}
                    </h3>
                    <p className="text-[11px] font-medium text-[#9A7BC1]">
                      {items.length > 0
                        ? `${items.length} ${items.length === 1 ? "skill" : "skills"} listed`
                        : "Ready to update"}
                    </p>
                  </div>
                </div>

                {items.length === 0 ? (
                  <div className="flex flex-1 items-center rounded-2xl border border-dashed border-[#8061A8]/22 bg-[#FFFDF8]/70 px-4 py-6 text-center">
                    <p className="w-full text-xs leading-relaxed text-[#7B6586]">
                      No skills published in this category yet. Editable placeholders are available in the Admin Panel.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {items.map((skill) => (
                      <div key={skill.id}>
                        <div className="mb-1.5 flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-[#35243D]">
                            {skill.name}
                          </span>
                          <span className="font-mono text-[11px] text-[#8061A8]">
                            {skill.proficiency_label || `${skill.proficiency}%`}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1ECFF]">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${Math.max(4, Math.min(100, skill.proficiency))}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full bg-gradient-to-r from-[#8061A8] to-[#9A7BC1]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
