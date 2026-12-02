"use client";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { ThemeToggle } from "./theme";
import { Flag } from "./flag";
import { LANGUAGES, LANGUAGE_META, type Language } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Brand mark: a lit sphere with a tilted orbit and a satellite, echoing the 3D hero. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-9 w-9 shrink-0", className)} aria-hidden>
      <defs>
        <radialGradient id="lm-sphere" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#c7d2fe" />
          <stop offset=".45" stopColor="#6366f1" />
          <stop offset="1" stopColor="#3b0764" />
        </radialGradient>
        <linearGradient id="lm-orbit" x1="0" x2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset=".5" stopColor="#a855f7" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="11" fill="url(#lm-sphere)" />
      <ellipse cx="14" cy="14" rx="4" ry="2.5" fill="#fff" opacity=".35" transform="rotate(-30 14 14)" />
      <ellipse cx="20" cy="20" rx="18" ry="6.5" fill="none" stroke="url(#lm-orbit)" strokeWidth="1.8" transform="rotate(-22 20 20)" />
      <circle cx="35.2" cy="14.6" r="2.6" fill="#22d3ee" />
      <circle cx="35.2" cy="14.6" r="4.5" fill="#22d3ee" opacity=".25" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <LogoMark />
      <span className="font-display text-[15px] font-semibold leading-none">
        LinguaAI<span className="block text-[10px] font-medium tracking-[.2em] text-muted-foreground">NAVIGATOR</span>
      </span>
    </Link>
  );
}

export function Header({ lang, setLang }: { lang: Language | null; setLang: (l: Language | null) => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/50">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 rounded-2xl border bg-card/60 p-1 backdrop-blur md:flex">
          {LANGUAGES.map((l) => (
            <button key={l} onClick={() => setLang(lang === l ? null : l)}
              className={cn("inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition", lang === l ? "bg-foreground text-background shadow" : "text-muted-foreground hover:text-foreground")}>
              <Flag lang={l} /> {LANGUAGE_META[l].native}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/admin"
            className="group relative inline-flex h-9 items-center gap-2 rounded-xl border border-foreground/25 bg-foreground/[.04] px-3 text-sm font-semibold transition hover:border-primary/70 hover:bg-primary/10 hover:shadow-[0_0_24px_-6px_hsl(var(--primary)/.8)]">
            <LayoutDashboard className="h-4 w-4 text-primary" /><span className="hidden sm:inline">Войти / Кабинет</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
