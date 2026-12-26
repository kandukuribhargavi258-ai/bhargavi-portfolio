import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FFFDF8] px-6 py-20">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#F1ECFF] blur-3xl opacity-80 animate-float-slow" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#F5DCE7] blur-3xl opacity-75 animate-float-reverse" />

      <div className="glass-card relative z-10 w-full max-w-lg rounded-[2rem] p-10 text-center sm:p-14">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F1ECFF] to-[#F5DCE7] text-[#8061A8]">
          <Compass className="h-8 w-8" strokeWidth={1.6} />
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#9A7BC1]">
          Error 404
        </p>
        <h1 className="mt-3 font-serif text-5xl font-semibold text-[#35243D] sm:text-6xl">
          Page not <span className="italic text-[#8061A8]">found</span>
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-[#5E4A68] sm:text-base">
          The page you are looking for might have moved, been renamed, or does not exist in this portfolio.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="btn-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Portfolio
          </Link>
          <Link
            href="/#contact"
            className="btn-secondary inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold"
          >
            Contact Me
          </Link>
        </div>
      </div>
    </main>
  );
}
