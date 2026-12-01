"use client";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { ItemCard } from "./item-card";
import { LANGUAGES, LANGUAGE_META, type Item, type Language, type Recommendation } from "@/lib/types";
import { cn } from "@/lib/utils";

const HeroScene = dynamic(() => import("./hero-scene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center"><div className="h-48 w-48 animate-pulse rounded-full bg-primary/20 blur-2xl" /></div>,
});

const EXAMPLES = [
  "Ищу испанский с нуля для путешествий, бюджет до 5000 тенге/час",
  "Английский B1, боюсь говорить на совещаниях в IT",
  "Подготовка к DELF B2 для переезда в Канаду",
  "Репетитор английского для подростка 14 лет",
];

interface SearchResult { chips: string[]; summary: string; results: Recommendation[]; engine: string }

export function Hero({ lang, setLang, onOpen }: { lang: Language | null; setLang: (l: Language | null) => void; onOpen: (i: Item) => void }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);
  useEffect(() => setMounted(true), []);

  async function search(q = query) {
    if (q.trim().length < 2) return;
    setQuery(q); setLoading(true); setError(null);
    try {
      const res = await fetch("/api/ai/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: q }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка поиска");
      setResult(data);
      if (data.intent?.language) setLang(data.intent.language);
      setTimeout(() => document.getElementById("ai-results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="relative overflow-hidden">
      <div className="mesh-bg pointer-events-none absolute inset-0" />
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 pb-10 pt-8 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-16 lg:pt-14">
        <div className="relative z-10 min-w-0 animate-fade-up">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1 text-xs font-medium backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative h-2 w-2 rounded-full bg-emerald-500" /></span>
            ИИ-навигатор по 🇬🇧 🇪🇸 🇫🇷 курсам и репетиторам
          </div>
          <h1 className="font-display mb-5 text-[1.7rem] font-semibold leading-[1.12] sm:text-[2.6rem] lg:text-[2.9rem] xl:text-[3.2rem]">
            Найдите идеальный курс или репетитора <span className="text-gradient">за 30 секунд</span> с помощью ИИ
          </h1>
          <p className="mb-7 max-w-xl text-base text-muted-foreground sm:text-lg">
            Опишите цель своими словами — навигатор проанализирует каталог и выдаст топ-3 варианта с честными плюсами и минусами.
          </p>

          <form onSubmit={(e) => { e.preventDefault(); search(); }} className="ring-gradient glass mb-4 flex items-center gap-2 rounded-2xl p-2">
            <Sparkles className="ml-2 h-5 w-5 shrink-0 text-primary" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Например: Ищу испанский с нуля для путешествий, бюджет до 5000 тенге/час"
              className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/70"
              aria-label="Запрос к ИИ-навигатору"
            />
            <button disabled={loading || query.trim().length < 2}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[linear-gradient(110deg,hsl(var(--primary)),hsl(var(--accent)))] px-4 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              <span className="hidden sm:inline">Подобрать</span>
            </button>
          </form>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {EXAMPLES.map((ex) => (
              <button key={ex} onClick={() => search(ex)} className="shrink-0 rounded-full border bg-card/60 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur transition hover:border-primary/40 hover:text-foreground">
                {ex}
              </button>
            ))}
          </div>
          {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

          <div className="mt-8 grid grid-cols-3 gap-4 text-xs sm:flex sm:gap-8 sm:text-sm">
            {[["3", "языка"], ["24+", "проверенных вариантов"], ["2 900+", "отзывов учтено"]].map(([n, l]) => (
              <div key={l}><div className="font-display text-xl font-semibold sm:text-2xl">{n}</div><div className="text-muted-foreground">{l}</div></div>
            ))}
          </div>
        </div>

        {/* 3D scene */}
        <div className="relative h-[340px] min-w-0 sm:h-[440px] lg:h-[560px]">
          <div className="absolute inset-0 rounded-full bg-primary/10 blur-3xl" />
          {mounted && <HeroScene active={lang} onSelect={(l) => setLang(lang === l ? null : l)} dark={resolvedTheme === "dark"} />}
          <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-muted-foreground">Нажмите на планету, чтобы выбрать язык</p>
        </div>
      </div>

      {/* Language quick tabs */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {LANGUAGES.map((l) => {
            const m = LANGUAGE_META[l];
            const on = lang === l;
            return (
              <button key={l} onClick={() => { setLang(on ? null : l); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); }}
                className={cn("glass group flex flex-col items-center gap-2 rounded-2xl p-3 text-center sm:flex-row sm:gap-3 sm:text-left transition hover:-translate-y-0.5 sm:p-4", on && "ring-2")}
                style={on ? { ["--tw-ring-color" as string]: m.color } : undefined}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-2xl transition group-hover:scale-110 sm:h-12 sm:w-12" style={{ background: `${m.color}22` }}>{m.flag}</span>
                <span className="min-w-0"><span className="block truncate text-xs font-semibold sm:text-base">{m.label}</span><span className="hidden text-xs text-muted-foreground sm:block">{m.native}</span></span>
              </button>
            );
          })}
        </div>
      </div>

      {result && (
        <div id="ai-results" className="relative mx-auto max-w-7xl scroll-mt-20 px-4 pt-12 sm:px-6">
          <div className="glass rounded-3xl p-5 sm:p-7">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary"><Sparkles className="h-4 w-4" /> Топ-3 от ИИ-навигатора</div>
                <p className="max-w-2xl text-sm text-muted-foreground">{result.summary}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.chips.map((c) => <span key={c} className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{c}</span>)}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {result.results.map((r, i) => (
                <div key={r.item.id} className="animate-fade-up" style={{ animationDelay: `${i * 90}ms` }}>
                  <ItemCard item={r.item} onOpen={onOpen} reason={r.reason} rank={i + 1} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
