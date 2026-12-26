"use client";

import { motion } from "framer-motion";
import { BookOpen, Compass, Heart, Sparkles, Target, User } from "lucide-react";
import type { Profile } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

export function AboutSection({ profile }: { profile: Profile }) {
  const cards = [
    {
      icon: User,
      title: "Who I Am",
      body: profile.about_who_i_am,
      tint: "from-[#F1ECFF] to-[#FFFDF8]",
    },
    {
      icon: BookOpen,
      title: "Educational Background",
      body: profile.about_education_summary,
      tint: "from-[#FBEFF4] to-[#FFFDF8]",
    },
    {
      icon: Compass,
      title: "Interest in Technology",
      body: profile.about_tech_interest,
      tint: "from-[#F1ECFF]/85 to-[#FFFDF8]",
    },
    {
      icon: Target,
      title: "Career Goals",
      body: profile.about_career_goals,
      tint: "from-[#F5DCE7]/65 to-[#FFFDF8]",
    },
    {
      icon: Heart,
      title: "Passion for Learning & Building",
      body: profile.about_passion,
      tint: "from-[#EAE0FF]/60 to-[#FFFDF8]",
    },
  ].filter((c) => Boolean(c.body));

  return (
    <section
      id="about"
      className="section-gradient-lavender relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="About Me"
          title="Thoughtful, curious, and"
          italicAccent="always growing"
          description="A closer look at my academic foundation, technical interests, and the principles guiding my journey into software development."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className={`premium-card rounded-3xl bg-gradient-to-br ${card.tint} p-7 ${
                  idx === 0 ? "md:col-span-2 lg:col-span-2" : ""
                }`}
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFFDF8] text-[#8061A8] shadow-sm ring-1 ring-[#8061A8]/12">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#35243D]">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5E4A68] sm:text-[15px]">
                  {card.body}
                </p>
              </motion.article>
            );
          })}

          {/* Professional Strengths Card */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="premium-card flex flex-col justify-between rounded-3xl bg-[#35243D] p-7 text-[#FFFDF8] md:col-span-2 lg:col-span-3"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-md">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFDF8]/12 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F5DCE7]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Core Strengths
                </div>
                <h3 className="mt-3 font-serif text-2xl font-semibold text-[#FFFDF8]">
                  Professional qualities I bring to every team
                </h3>
              </div>
              <div className="flex flex-wrap gap-2.5 lg:max-w-xl lg:justify-end">
                {(profile.about_strengths ?? []).length > 0 ? (
                  profile.about_strengths.map((strength) => (
                    <span
                      key={strength}
                      className="rounded-full border border-[#FFFDF8]/18 bg-[#FFFDF8]/10 px-4 py-2 text-xs font-medium text-[#FFFDF8] backdrop-blur-sm transition-colors hover:bg-[#8061A8]/50 sm:text-sm"
                    >
                      {strength}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-[#F1ECFF]/80">
                    Strengths can be customized anytime from the Admin Dashboard.
                  </p>
                )}
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
