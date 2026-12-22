"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Globe, Heart, LayoutDashboard, LifeBuoy } from "lucide-react";
import { openSupport } from "@/lib/site";
import { LanguagePicker } from "./language-picker";
import { openFavorites, useFavorites } from "@/lib/saved";
import { ThemeToggle } from "./theme";
import { Flag } from "./flag";
import { FEATURED_LANGUAGES, LANGUAGES, LANGUAGE_META, type Language } from "@/lib/types";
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
  const [picker, setPicker] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/50">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 rounded-2xl border bg-card/60 p-1 backdrop-blur lg:flex">
          {FEATURED_LANGUAGES.slice(0, 3).map((l) => (
            <button key={l} onClick={() => setLang(lang === l ? null : l)}
              className={cn("inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition", lang === l ? "bg-foreground text-background shadow" : "text-muted-foreground hover:text-foreground")}>
              <Flag lang={l} /> {LANGUAGE_META[l].native}
            </button>
          ))}
          {lang && !FEATURED_LANGUAGES.slice(0, 3).includes(lang) && (
            <button onClick={() => setLang(null)} className="inline-flex items-center gap-2 rounded-xl bg-foreground px-3 py-1.5 text-sm font-medium text-background shadow">
              <Flag lang={lang} /> {LANGUAGE_META[lang].native}
            </button>
          )}
          <button onClick={() => setPicker(true)} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground">
            <Globe className="h-4 w-4" /> Ещё {LANGUAGES.length - 3} <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </nav>
        <LanguagePicker open={picker} onClose={() => setPicker(false)} value={lang} onChange={setLang} />
        <div className="flex items-center gap-2">
          <button onClick={openSupport} title="Помощь и поддержка" aria-label="Помощь и поддержка"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border bg-card/60 px-2.5 text-sm font-medium text-muted-foreground backdrop-blur transition hover:text-primary">
            <LifeBuoy className="h-4 w-4" /><span className="sm:hidden">Помощь</span><span className="hidden xl:inline">Поддержка</span>
          </button>
          <FavoritesButton />
          <ThemeToggle />
          <Link href="/admin"
            className="group relative hidden h-9 items-center gap-2 rounded-xl border border-foreground/25 sm:inline-flex bg-foreground/[.04] px-3 text-sm font-semibold transition hover:border-primary/70 hover:bg-primary/10 hover:shadow-[0_0_24px_-6px_hsl(var(--primary)/.8)]">
            <LayoutDashboard className="h-4 w-4 text-primary" /><span className="hidden sm:inline">Войти / Кабинет</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function FavoritesButton() {
  const { ids } = useFavorites();
  return (
    <button onClick={openFavorites} aria-label={`Избранное: ${ids.length}`} title="Избранное"
      className="relative grid h-9 w-9 place-items-center rounded-xl border bg-card/60 text-muted-foreground backdrop-blur transition hover:text-pink-500">
      <Heart className={cn("h-4 w-4", ids.length > 0 && "fill-pink-500 text-pink-500")} />
      {ids.length > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">{ids.length}</span>}
    </button>
  );
}
