import Link from "next/link";
import { Github, Lock, Mail } from "lucide-react";
import type { Profile } from "@/types/portfolio";

export function Footer({ profile }: { profile: Profile }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#8061A8]/14 bg-[#FFFDF8]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8061A8] to-[#9A7BC1] font-serif text-base italic font-semibold text-[#FFFDF8]">
              KB
            </span>
            <div>
              <p className="font-serif text-base font-semibold text-[#35243D]">
                {profile.full_name}
              </p>
              <p className="text-xs text-[#7B6586]">{profile.headline}</p>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#5E4A68]"
          >
            <a href="#home" className="hover:text-[#8061A8]">
              Home
            </a>
            <a href="#about" className="hover:text-[#8061A8]">
              About
            </a>
            <a href="#education" className="hover:text-[#8061A8]">
              Education
            </a>
            <a href="#skills" className="hover:text-[#8061A8]">
              Skills
            </a>
            <a href="#projects" className="hover:text-[#8061A8]">
              Projects
            </a>
            <a href="#achievements" className="hover:text-[#8061A8]">
              Achievements
            </a>
            <a href="#resume" className="hover:text-[#8061A8]">
              Resume
            </a>
            <a href="#contact" className="hover:text-[#8061A8]">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {profile.email ? (
              <a
                href={`mailto:${profile.email}`}
                aria-label="Email"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8061A8]/18 bg-[#F1ECFF]/60 text-[#35243D] transition-colors hover:bg-[#F1ECFF]"
              >
                <Mail className="h-4 w-4" />
              </a>
            ) : null}
            {profile.github_url ? (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8061A8]/18 bg-[#F1ECFF]/60 text-[#35243D] transition-colors hover:bg-[#F1ECFF]"
              >
                <Github className="h-4 w-4" />
              </a>
            ) : null}
            <Link
              href="/admin"
              aria-label="Admin portal"
              title="Admin Portal"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8061A8]/18 bg-[#FFFDF8] text-[#9A7BC1] transition-colors hover:bg-[#F1ECFF] hover:text-[#8061A8]"
            >
              <Lock className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#8061A8]/10 pt-6 text-xs text-[#7B6586] sm:flex-row">
          <p>© {year} {profile.full_name}. All rights reserved.</p>
          <p>Computer Science Undergraduate · HITAM</p>
        </div>
      </div>
    </footer>
  );
}
