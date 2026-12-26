"use client";

import { motion } from "framer-motion";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  italicAccent?: string;
  description?: string;
  align?: "left" | "center";
}

export function SectionHeader({
  eyebrow,
  title,
  italicAccent,
  description,
  align = "center",
}: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={
        align === "center"
          ? "mx-auto mb-14 max-w-2xl text-center"
          : "mb-12 max-w-2xl text-left"
      }
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-[#8061A8]/18 bg-[#F1ECFF]/80 px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#8061A8]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#8061A8]" />
        {eyebrow}
      </span>
      <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight text-[#35243D] sm:text-4xl lg:text-[2.75rem]">
        {title}{" "}
        {italicAccent ? (
          <span className="italic text-[#8061A8]">{italicAccent}</span>
        ) : null}
      </h2>
      {description ? (
        <p className="mt-4 text-sm leading-relaxed text-[#5E4A68] sm:text-base">
          {description}
        </p>
      ) : null}
    </motion.div>
  );
}
