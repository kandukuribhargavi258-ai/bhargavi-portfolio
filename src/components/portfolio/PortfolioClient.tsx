"use client";

import type { PublicPortfolioData } from "@/types/portfolio";
import { AboutSection } from "./AboutSection";
import { AchievementsSection } from "./AchievementsSection";
import { ContactSection } from "./ContactSection";
import { EducationSection } from "./EducationSection";
import { Footer } from "./Footer";
import { HeroSection } from "./HeroSection";
import { Navbar } from "./Navbar";
import { ProjectsSection } from "./ProjectsSection";
import { ResumeSection } from "./ResumeSection";
import { SkillsSection } from "./SkillsSection";

export function PortfolioClient({ data }: { data: PublicPortfolioData }) {
  const undergrad = data.education.find((e) => e.level === "undergraduate");

  return (
    <div className="min-h-screen bg-[#FFFDF8] text-[#35243D]">
      <Navbar fullName={data.profile.full_name} />
      <main>
        <HeroSection
          profile={data.profile}
          resume={data.resume}
          undergrad={undergrad}
        />
        <AboutSection profile={data.profile} />
        <EducationSection education={data.education} />
        <SkillsSection skills={data.skills} />
        <ProjectsSection projects={data.projects} />
        <AchievementsSection
          achievements={data.achievements}
          certifications={data.certifications}
        />
        <ResumeSection resume={data.resume} />
        <ContactSection profile={data.profile} />
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
