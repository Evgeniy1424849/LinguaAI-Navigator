"use client";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { ExampleBadge } from "@/components/example-badge";
import { isExample } from "@/lib/example";
import { Globe, Loader2, Sparkles, Star } from "lucide-react";
import { Flag } from "./flag";
import { ItemCard } from "./item-card";
import { LanguagePicker } from "./language-picker";
import { FEATURED_LANGUAGES, LANGUAGES, LANGUAGE_META, type Item, type Language, type Recommendation } from "@/lib/types";
import { cn, formatKZT, formatNum } from "@/lib/utils";

export type SearchScope = "all" | "tutor" | "course" | "club";
const SCOPES: { id: SearchScope; label: string }[] = [
  { id: "all", label: "Всё" },
  { id: "tutor", label: "Репетиторы" },
  { id: "course", label: "Курсы" },
  { id: "club", label: "Клубы" },
];

const HeroScene = dynamic(() => import("./hero-scene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center"><div className="h-48 w-48 animate-pulse rounded-full bg-primary/20 blur-2xl" /></div>,
});

const EXAMPLES = [
  "Ищу испанский с нуля для путешествий, бюджет до 5000 тенге/час",
  "Английский B1, боюсь говорить на совещаниях в IT",
  "Подготовка к DELF B2 для переезда в Канаду",
  "Корейский с нуля для K-pop и путешествий",
  "Китайский HSK 3 для работы, до 8000 тенге",
];

interface SearchResult { chips: string[]; summary: string; results: Recommendation[]; engine: string }

export function Hero({ items, lang, setLang, onOpen }: { items: Item[]; lang: Language | null; setLang: (l: Language | null) => void; onOpen: (i: Item) => void }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [scope, setScope] = useState<SearchScope>("all");
  const [picker, setPicker] = useState(false);
  const reviews = items.filter((i) => !isExample(i)).reduce((n, i) => n + i.reviews_count, 0);

  // Best-rated tutor per language → shown as a hover card on each 3D planet.
  const spotlight = Object.fromEntries(
    LANGUAGES.map((l) => {
      const pool = items.filter((i) => i.language === l);
      const best = [...pool].sort((a, b) => Number(b.category === "tutor") - Number(a.category === "tutor") || b.rating - a.rating)[0];
      return [l, best ? { name: best.title.split(" — ")[0], tag: isExample(best) ? "пример" : best.tags[0], price: formatKZT(best.price), rating: best.rating } : null];
    }),
  ) as Record<Language, { name: string; tag: string; price: string; rating: number } | null>;
  const preview = [...items].sort((a, b) => b.rating * Math.log(b.reviews_count + 1) - a.rating * Math.log(a.reviews_count + 1))[0];
  useEffect(() => setMounted(true), []);

  async function search(q = query) {
    if (q.trim().length < 2) return;
    setQuery(q); setLoading(true); setError(null);
    try {
      const res = await fetch("/api/ai/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: q, scope }) });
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
      <div aria-hidden className="pointer-events-none absolute -left-24 top-[38%] h-72 w-[38rem] rounded-full bg-[hsl(var(--primary)/.28)] blur-[120px] dark:bg-[hsl(var(--primary)/.35)]" />
      <div aria-hidden className="pointer-events-none absolute right-[-6rem] top-10 h-[30rem] w-[30rem] rounded-full bg-[hsl(265_90%_60%/.22)] blur-[120px] dark:bg-[hsl(265_90%_60%/.35)]" />
      <div aria-hidden className="pointer-events-none absolute right-[18%] top-[45%] h-64 w-64 rounded-full bg-[hsl(190_95%_55%/.18)] blur-[110px] dark:bg-[hsl(190_95%_55%/.25)]" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 pb-10 pt-8 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-16 lg:pt-14">
        <div className="relative z-10 min-w-0 animate-fade-up">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1 text-xs font-medium backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative h-2 w-2 rounded-full bg-emerald-500" /></span>
            ИИ-навигатор по <span className="inline-flex gap-1">{FEATURED_LANGUAGES.map((l) => <Flag key={l} lang={l} />)}</span> <span className="text-muted-foreground">+{LANGUAGES.length - FEATURED_LANGUAGES.length}</span> языкам
          </div>
          <h1 className="font-display mb-5 text-[1.7rem] font-semibold leading-[1.12] sm:text-[2.6rem] lg:text-[2.9rem] xl:text-[3.2rem]">
            Найдите идеальный курс или репетитора <span className="text-gradient">за 30 секунд</span> с помощью ИИ
          </h1>
          <p className="mb-7 max-w-xl text-base text-muted-foreground sm:text-lg">
            Опишите цель своими словами — навигатор проанализирует каталог и выдаст топ-3 варианта с честными плюсами и минусами.
          </p>

          <div role="radiogroup" aria-label="Что ищем" className="mb-3 inline-flex rounded-xl border border-foreground/10 bg-card/50 p-1 backdrop-blur-md">
            {SCOPES.map((sc) => (
              <button key={sc.id} type="button" role="radio" aria-checked={scope === sc.id} onClick={() => setScope(sc.id)}
                className={cn("rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:px-4 sm:text-sm",
                  scope === sc.id ? "bg-foreground text-background shadow" : "text-muted-foreground hover:text-foreground")}>
                {sc.label}
              </button>
            ))}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); search(); }} className="ring-gradient glass mb-4 flex items-center gap-2 rounded-2xl p-2 shadow-[0_0_60px_-20px_hsl(var(--primary)/.6)]">
            <Sparkles className="ml-2 h-5 w-5 shrink-0 text-primary" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Например: Ищу испанский с нуля для путешествий, бюджет до 5000 тенге/час"
              className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/70"
              aria-label="Запрос к ИИ-навигатору"
            />
            <button disabled={loading || query.trim().length < 2} aria-label="Подобрать"
              className="cta-gradient inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white sm:px-5 disabled:cursor-not-allowed disabled:opacity-70">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span className="hidden sm:inline">Подобрать</span>
            </button>
          </form>
          <div className="no-scrollbar fade-right -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {EXAMPLES.map((ex) => (
              <button key={ex} onClick={() => search(ex)} className="chip-glass shrink-0 rounded-full px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground">
                {ex}
              </button>
            ))}
          </div>
          {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

          <div className="mt-8 grid grid-cols-3 gap-4 text-xs sm:flex sm:gap-8 sm:text-sm">
            {[[String(LANGUAGES.length), "языков"], [String(items.length), "карточек в каталоге"], reviews ? [formatNum(reviews), "отзывов учтено"] : ["0 ₸", "за подбор"]].map(([n, l]) => (
              <div key={l}><div className="font-display text-xl font-semibold sm:text-2xl">{n}</div><div className="text-muted-foreground">{l}</div></div>
            ))}
          </div>
        </div>

        {/* 3D scene */}
        <div className="relative flex min-w-0 flex-col">
          <div className="relative h-[340px] sm:h-[420px] lg:h-[460px]">
          <div className="absolute inset-0 rounded-full bg-primary/10 blur-3xl" />
          {mounted && <HeroScene active={lang} onSelect={(l) => setLang(lang === l ? null : l)} dark={resolvedTheme === "dark"} spotlight={spotlight} />}
          <p className="pointer-events-none absolute right-2 top-2 hidden text-xs text-muted-foreground lg:block">Наведите на флаг · нажмите, чтобы выбрать язык</p>
          </div>
          {preview && (
            <button onClick={() => onOpen(preview)}
              className="glass relative z-30 -mt-6 hidden w-full max-w-[24rem] self-center rounded-2xl p-4 text-left transition hover:-translate-y-1 sm:block">
              <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
                <span className="flex items-center gap-1.5 whitespace-nowrap text-primary"><Sparkles className="h-3.5 w-3.5" />Пример выдачи ИИ</span>
                <span className="whitespace-nowrap rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-600 dark:text-emerald-400">98% совпадение</span>
              </div>
              <div className="mb-1 flex items-center gap-2 text-sm font-semibold"><Flag lang={preview.language} />{preview.title}<ExampleBadge item={preview} /></div>
              <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{preview.rating} · {formatKZT(preview.price)}
              </div>
              <p className="text-xs leading-relaxed"><span className="font-semibold">💡 </span><span className="text-muted-foreground">{preview.ai_summary.pros}</span></p>
              <p className="mt-1 text-xs leading-relaxed"><span className="font-semibold">⚠️ </span><span className="text-muted-foreground">{preview.ai_summary.cons}</span></p>
            </button>
          )}
        </div>
      </div>

      {/* Language quick tabs */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
          {FEATURED_LANGUAGES.map((l) => {
            const m = LANGUAGE_META[l];
            const on = lang === l;
            return (
              <button key={l} onClick={() => { setLang(on ? null : l); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); }}
                className={cn("glass group flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition hover:-translate-y-0.5 lg:flex-row lg:text-left", on && "ring-2")}
                style={on ? { ["--tw-ring-color" as string]: m.color } : undefined}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl transition group-hover:scale-110" style={{ background: `${m.color}22` }}><Flag lang={l} className="text-[24px]" /></span>
                <span className="min-w-0"><span className="block truncate text-xs font-semibold sm:text-sm">{m.label}</span><span className="hidden text-xs text-muted-foreground lg:block">{m.native}</span></span>
              </button>
            );
          })}
          <button onClick={() => setPicker(true)}
            className={cn("glass group flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition hover:-translate-y-0.5 lg:flex-row lg:text-left", lang && !FEATURED_LANGUAGES.includes(lang) && "ring-2 ring-primary")}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition group-hover:scale-110">
              {lang && !FEATURED_LANGUAGES.includes(lang) ? <Flag lang={lang} className="text-[24px]" /> : <Globe className="h-5 w-5" />}
            </span>
            <span className="min-w-0"><span className="block truncate text-xs font-semibold sm:text-sm">{lang && !FEATURED_LANGUAGES.includes(lang) ? LANGUAGE_META[lang].label : "Все языки"}</span><span className="hidden text-xs text-muted-foreground lg:block">ещё {LANGUAGES.length - FEATURED_LANGUAGES.length}</span></span>
          </button>
        </div>
        <LanguagePicker open={picker} onClose={() => setPicker(false)} value={lang} items={items}
          onChange={(l) => { setLang(l); setTimeout(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }), 50); }} />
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
