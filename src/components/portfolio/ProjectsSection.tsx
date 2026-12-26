"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderGit2,
  Github,
  Sparkles,
  X,
} from "lucide-react";
import type { Project, ProjectStatus } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

const STATUS_STYLE: Record<ProjectStatus, string> = {
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  "In Progress": "bg-[#F1ECFF] text-[#8061A8] border-[#8061A8]/20",
  Planned: "bg-[#FBEFF4] text-[#9A5B7A] border-[#E8BED3]/70",
};

const FILTERS = ["All", "Completed", "In Progress", "Planned"] as const;

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>("All");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  const filtered =
    activeFilter === "All"
      ? projects
      : projects.filter((p) => p.status === activeFilter);

  const openModal = (project: Project) => {
    setSelectedProject(project);
    setSlideIdx(0);
  };

  const galleryImages = selectedProject
    ? [
        ...(selectedProject.thumbnail_url ? [selectedProject.thumbnail_url] : []),
        ...(selectedProject.screenshots ?? []).filter(
          (url) => url && url !== selectedProject.thumbnail_url
        ),
      ]
    : [];

  return (
    <section id="projects" className="relative bg-[#FFFDF8] py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Portfolio"
          title="Selected"
          italicAccent="projects"
          description="Real projects published from the admin dashboard, complete with architecture notes, technologies, screenshots, repositories, and live demos."
        />

        {/* Filter Pills */}
        {projects.length > 0 ? (
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-full px-5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    isActive
                      ? "bg-[#8061A8] text-[#FFFDF8] shadow-md shadow-[#8061A8]/25"
                      : "border border-[#8061A8]/18 bg-[#FFFDF8] text-[#5E4A68] hover:border-[#8061A8]/35 hover:bg-[#F1ECFF]/60"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card mx-auto max-w-2xl rounded-[2rem] p-10 text-center sm:p-14"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F1ECFF] to-[#F5DCE7] text-[#8061A8]">
              <FolderGit2 className="h-7 w-7" strokeWidth={1.7} />
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
              {projects.length === 0
                ? "Projects coming soon"
                : `No ${activeFilter.toLowerCase()} projects yet`}
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5E4A68]">
              {projects.length === 0
                ? "New software projects are actively being crafted and will appear here as soon as they are published from the private Admin Dashboard. No placeholder or fabricated links are shown."
                : "Try switching the filter above to explore other projects."}
            </p>
          </motion.div>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className="premium-card group flex flex-col overflow-hidden rounded-3xl"
              >
                <button
                  type="button"
                  onClick={() => openModal(project)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#F1ECFF] to-[#F5DCE7] text-left"
                >
                  {project.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.thumbnail_url}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Sparkles className="h-10 w-10 text-[#9A7BC1]/60" />
                    </div>
                  )}
                  <span
                    className={`absolute top-4 right-4 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-md ${
                      STATUS_STYLE[project.status] ?? STATUS_STYLE["In Progress"]
                    }`}
                  >
                    {project.status}
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-6">
                  <button
                    type="button"
                    onClick={() => openModal(project)}
                    className="text-left"
                  >
                    <h3 className="font-serif text-xl font-semibold text-[#35243D] transition-colors group-hover:text-[#8061A8]">
                      {project.title}
                    </h3>
                  </button>
                  <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-[#5E4A68]">
                    {project.short_description || project.description}
                  </p>

                  {project.technologies.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-[#F1ECFF]/85 px-2.5 py-1 font-mono text-[10px] font-medium text-[#8061A8]"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 4 ? (
                        <span className="rounded-full bg-[#F5DCE7]/65 px-2.5 py-1 font-mono text-[10px] font-medium text-[#5E4A68]">
                          +{project.technologies.length - 4}
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="mt-5 flex items-center justify-between border-t border-[#8061A8]/12 pt-4">
                    <button
                      type="button"
                      onClick={() => openModal(project)}
                      className="text-xs font-semibold text-[#8061A8] transition-colors hover:text-[#35243D]"
                    >
                      View Details →
                    </button>
                    <div className="flex items-center gap-2">
                      {project.github_url ? (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} GitHub repository`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#8061A8]/18 bg-[#FFFDF8] text-[#35243D] transition-colors hover:bg-[#F1ECFF]"
                        >
                          <Github className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                      {project.live_demo_url ? (
                        <a
                          href={project.live_demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} live demo`}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8061A8] text-[#FFFDF8] transition-colors hover:bg-[#6B4E91]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#35243D]/45 p-4 backdrop-blur-sm"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] bg-[#FFFDF8] p-6 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="sticky top-0 float-right z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#F1ECFF] text-[#35243D] transition-colors hover:bg-[#E5DCFF]"
              >
                <X className="h-4 w-4" />
              </button>

              {galleryImages.length > 0 ? (
                <div className="relative mb-6 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#F1ECFF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={galleryImages[slideIdx]}
                    alt={`${selectedProject.title} screenshot ${slideIdx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {galleryImages.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIdx(
                            (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                          )
                        }
                        aria-label="Previous screenshot"
                        className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-[#FFFDF8]/90 p-2 text-[#35243D] shadow-md hover:bg-[#FFFDF8]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIdx((prev) => (prev + 1) % galleryImages.length)
                        }
                        aria-label="Next screenshot"
                        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-[#FFFDF8]/90 p-2 text-[#35243D] shadow-md hover:bg-[#FFFDF8]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-[#35243D]/45 px-2.5 py-1 backdrop-blur-sm">
                        {galleryImages.map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            aria-label={`View slide ${i + 1}`}
                            onClick={() => setSlideIdx(i)}
                            className={`h-1.5 rounded-full transition-all ${
                              i === slideIdx ? "w-5 bg-[#FFFDF8]" : "w-1.5 bg-[#FFFDF8]/50"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    STATUS_STYLE[selectedProject.status] ?? STATUS_STYLE["In Progress"]
                  }`}
                >
                  {selectedProject.status}
                </span>
                {selectedProject.featured ? (
                  <span className="rounded-full bg-[#F5DCE7] px-3 py-1 text-xs font-semibold text-[#35243D]">
                    Featured
                  </span>
                ) : null}
              </div>

              <h3 className="mt-4 font-serif text-3xl font-semibold text-[#35243D]">
                {selectedProject.title}
              </h3>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#5E4A68] sm:text-base">
                {selectedProject.description}
              </p>

              {selectedProject.technologies.length > 0 ? (
                <div className="mt-6">
                  <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A7BC1]">
                    Technologies Used
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-[#F1ECFF] px-3.5 py-1.5 font-mono text-xs font-medium text-[#8061A8]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-8 flex flex-wrap gap-3">
                {selectedProject.live_demo_url ? (
                  <a
                    href={selectedProject.live_demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Live Demo
                  </a>
                ) : null}
                {selectedProject.github_url ? (
                  <a
                    href={selectedProject.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
                  >
                    <Github className="h-4 w-4" />
                    View Repository
                  </a>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
