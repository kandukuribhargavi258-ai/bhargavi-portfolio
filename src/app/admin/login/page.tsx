"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [mode, setMode] = useState<"supabase" | "sqlite">("sqlite");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean; needsAdminSetup?: boolean; mode?: "supabase" | "sqlite" }) => {
        if (data.authenticated) {
          router.replace("/admin");
          return;
        }
        setNeedsSetup(Boolean(data.needsAdminSetup));
        setMode(data.mode ?? "sqlite");
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFDF8]">
        <Loader2 className="h-7 w-7 animate-spin text-[#8061A8]" />
      </div>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FFFDF8] px-5 py-14">
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#F1ECFF] blur-3xl opacity-90" />
      <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-[#F5DCE7] blur-3xl opacity-85" />

      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-[#8061A8] transition-colors hover:text-[#35243D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Portfolio
        </Link>

        <div className="glass-card rounded-[2rem] p-8 sm:p-10">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8061A8] to-[#9A7BC1] text-[#FFFDF8] shadow-lg shadow-[#8061A8]/30">
              <Lock className="h-6 w-6" />
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#9A7BC1]">
              Private Portal
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#35243D]">
              Admin Sign In
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#5E4A68]">
              Authorized administrator access only. No public registration is enabled.
            </p>
          </div>

          {needsSetup ? (
            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
              <p className="font-semibold">First-time setup required</p>
              <p className="mt-1">
                No admin account exists in the local database yet. Run{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  npm run admin:create
                </code>{" "}
                in your terminal to create your secure email and password.
              </p>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-[#35243D]"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#35243D] placeholder:text-[#9A7BC1]/60 focus:border-[#8061A8] focus:outline-none focus:ring-2 focus:ring-[#8061A8]/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-[#35243D]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-[#8061A8]/20 bg-[#FFFDF8] px-4 py-3 pr-11 text-sm text-[#35243D] placeholder:text-[#9A7BC1]/60 focus:border-[#8061A8] focus:outline-none focus:ring-2 focus:ring-[#8061A8]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#9A7BC1] hover:text-[#35243D]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In to Dashboard"
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-[#7B6586]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#8061A8]" />
            <span>
              Secured via {mode === "supabase" ? "Supabase Auth & RLS" : "scrypt & HttpOnly sessions"}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
