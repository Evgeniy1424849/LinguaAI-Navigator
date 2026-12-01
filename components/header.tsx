"use client";
import Link from "next/link";
import { Compass, LayoutDashboard } from "lucide-react";
import { ThemeToggle } from "./theme";
import { LANGUAGES, LANGUAGE_META, type Language } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--accent)))] text-white shadow-lg shadow-primary/30">
        <Compass className="h-5 w-5" />
      </span>
      <span className="font-display text-[15px] font-semibold leading-none">LinguaAI<span className="block text-[10px] font-medium tracking-[.2em] text-muted-foreground">NAVIGATOR</span></span>
    </Link>
  );
}

export function Header({ lang, setLang }: { lang: Language | null; setLang: (l: Language | null) => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/50">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 rounded-2xl border bg-card/60 p-1 backdrop-blur md:flex">
          {LANGUAGES.map((l) => (
            <button key={l} onClick={() => setLang(lang === l ? null : l)}
              className={cn("rounded-xl px-3 py-1.5 text-sm font-medium transition", lang === l ? "bg-foreground text-background shadow" : "text-muted-foreground hover:text-foreground")}>
              {LANGUAGE_META[l].flag} {LANGUAGE_META[l].native}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/admin" className="inline-flex h-9 items-center gap-2 rounded-xl bg-foreground px-3 text-sm font-medium text-background transition hover:opacity-85">
            <LayoutDashboard className="h-4 w-4" /><span className="hidden sm:inline">Войти / Кабинет</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
