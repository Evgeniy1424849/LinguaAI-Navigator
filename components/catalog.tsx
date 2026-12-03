"use client";
import { useMemo, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { ItemCard } from "./item-card";
import { Flag } from "./flag";
import { applyFilters } from "@/lib/filters";
import {
  CATEGORIES, CATEGORY_LABEL, GOALS, GOAL_LABEL, LANGUAGES, LANGUAGE_META, LEVELS, LEVEL_LABEL,
  type Category, type Goal, type Item, type ItemFilters, type Language, type Level,
} from "@/lib/types";
import { cn, formatNum } from "@/lib/utils";

const PRICE_STEPS = [0, 3000, 5000, 8000, 12000, 30000, 50000, 100000];

function Pills<T extends string>({ label, options, value, onChange, render }: { label: string; options: readonly T[]; value?: T; onChange: (v?: T) => void; render: (v: T) => string }) {
  return (
    <div>
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button key={o} onClick={() => onChange(value === o ? undefined : o)}
            className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition",
              value === o ? "border-transparent bg-foreground text-background" : "bg-card/60 text-muted-foreground hover:border-primary/40 hover:text-foreground")}>
            {render(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Catalog({ items, lang, setLang, onOpen }: { items: Item[]; lang: Language | null; setLang?: (l: Language | null) => void; onOpen: (i: Item) => void }) {
  const [category, setCategory] = useState<Category>();
  const [level, setLevel] = useState<Level>();
  const [goal, setGoal] = useState<Goal>();
  const [priceIdx, setPriceIdx] = useState(0);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<NonNullable<ItemFilters["sort"]>>("rating");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(
    () => applyFilters(items, { language: lang ?? undefined, category, level, goal, maxPrice: PRICE_STEPS[priceIdx] || undefined, q, sort }),
    [items, lang, category, level, goal, priceIdx, q, sort],
  );
  const active = [lang && setLang ? lang : undefined, category, level, goal, priceIdx || undefined, q || undefined].filter(Boolean).length;
  const reset = () => { setLang?.(null); setCategory(undefined); setLevel(undefined); setGoal(undefined); setPriceIdx(0); setQ(""); };

  return (
    <section id="catalog" className="mx-auto max-w-7xl scroll-mt-16 px-4 py-16 sm:px-6 lg:py-24">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">Каталог</div>
          <h2 className="font-display text-2xl font-semibold sm:text-4xl">
            {lang ? <><Flag lang={lang} className="mr-2" />{LANGUAGE_META[lang].label} язык</> : "Все языки"}
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">Найдено: <span className="font-semibold text-foreground">{filtered.length}</span> из {items.length}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Filters */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="mb-3 flex gap-2 lg:hidden">
            <button onClick={() => setShowFilters((s) => !s)} className="glass inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-medium">
              <SlidersHorizontal className="h-4 w-4" /> Фильтры {active > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">{active}</span>}
            </button>
          </div>
          <div className={cn("glass space-y-5 rounded-2xl p-5", !showFilters && "hidden lg:block")}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск: IELTS, носитель…"
                className="h-10 w-full rounded-xl border bg-background/60 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            {setLang && (
              <div>
                <label htmlFor="lang-filter" className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Язык</label>
                <select id="lang-filter" value={lang ?? ""} onChange={(e) => setLang((e.target.value || null) as Language | null)}
                  className="h-10 w-full rounded-xl border bg-background/60 px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="">Все языки ({items.length})</option>
                  {LANGUAGES.map((l) => {
                    const n = items.filter((i) => i.language === l).length;
                    return <option key={l} value={l}>{LANGUAGE_META[l].label} ({n})</option>;
                  })}
                </select>
              </div>
            )}
            <Pills label="Тип обучения" options={CATEGORIES} value={category} onChange={setCategory} render={(c) => CATEGORY_LABEL[c]} />
            <Pills label="Уровень" options={LEVELS.filter((l) => l !== "All")} value={level} onChange={setLevel} render={(l) => LEVEL_LABEL[l].split(" · ")[0]} />
            <Pills label="Цель" options={GOALS} value={goal} onChange={setGoal} render={(g) => GOAL_LABEL[g]} />
            <div>
              <div className="mb-2 flex justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span>Цена до</span><span className="normal-case text-foreground">{priceIdx ? `${formatNum(PRICE_STEPS[priceIdx])} ₸` : "любая"}</span>
              </div>
              <input type="range" min={0} max={PRICE_STEPS.length - 1} value={priceIdx} onChange={(e) => setPriceIdx(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" />
            </div>
            {active > 0 && (
              <button onClick={reset} className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"><RotateCcw className="h-3.5 w-3.5" />Сбросить фильтры</button>
            )}
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-4 flex items-center justify-end gap-2">
            <label className="text-xs text-muted-foreground" htmlFor="sort">Сортировка</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="h-9 rounded-xl border bg-card/60 px-3 text-sm outline-none">
              <option value="rating">По рейтингу</option>
              <option value="price_asc">Сначала дешевле</option>
              <option value="price_desc">Сначала дороже</option>
              <option value="new">Новые</option>
            </select>
          </div>
          {filtered.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item, i) => (
                <div key={item.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                  <ItemCard item={item} onOpen={onOpen} />
                </div>
              ))}
            </div>
          ) : (
            <div className="glass grid place-items-center rounded-2xl p-12 text-center">
              <div className="mb-2 text-4xl">🔭</div>
              <p className="mb-1 font-semibold">Ничего не найдено</p>
              <p className="mb-4 text-sm text-muted-foreground">Попробуйте ослабить фильтры или спросите ИИ-помощника.</p>
              <button onClick={reset} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted">Сбросить фильтры</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
