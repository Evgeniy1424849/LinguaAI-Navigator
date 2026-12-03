"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { Modal } from "./ui/modal";
import { Flag } from "./flag";
import { ItemCard } from "./item-card";
import { FEATURED_LANGUAGES, LANGUAGES, LANGUAGE_META, type Item, type Language, type Recommendation } from "@/lib/types";
import { cn, formatKZT } from "@/lib/utils";

type Answers = { language?: Language; goal?: string; level?: string; format?: string; budget?: number };

const GOALS = [
  { id: "работа IT собеседование", label: "Работа и карьера", emoji: "💼" },
  { id: "переезд релокация", label: "Переезд", emoji: "✈️" },
  { id: "экзамен сертификат", label: "Экзамен", emoji: "🎓" },
  { id: "разговорный барьер", label: "Свободно говорить", emoji: "🗣️" },
  { id: "путешествия", label: "Путешествия", emoji: "🌍" },
  { id: "для подростка", label: "Для ребёнка", emoji: "🧒" },
];
const LEVELS = [
  { id: "с нуля", label: "С нуля", hint: "Знаю пару слов или ничего" },
  { id: "B1", label: "Средний", hint: "Понимаю, но говорю с трудом" },
  { id: "C1 продвинутый", label: "Продвинутый", hint: "Говорю свободно, нужна шлифовка" },
  { id: "", label: "Не знаю", hint: "Подберём варианты для любого уровня" },
];
const FORMATS = [
  { id: "all", q: "", label: "Не важно", hint: "Покажите лучшее" },
  { id: "tutor", q: "репетитор", label: "Репетитор 1-на-1", hint: "Своя программа и график" },
  { id: "course", q: "школа", label: "Школа или курс", hint: "Мини-группы, структура" },
  { id: "club", q: "клуб", label: "Разговорный клуб", hint: "Практика, недорого" },
];
const BUDGETS = [3000, 5000, 8000, 12000, 0];

const STEP_TITLES = ["Какой язык?", "Зачем вам язык?", "Ваш уровень сейчас?", "Как удобнее заниматься?", "Бюджет за урок?"];

/** 5-step guided search for people who don't know what to type. Builds a query for /api/ai/search. */
export function QuizModal({ open, onClose, onOpen }: { open: boolean; onClose: () => void; onOpen: (i: Item) => void }) {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ results: Recommendation[]; chips: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAllLangs, setShowAllLangs] = useState(false);

  const pick = (patch: Answers) => {
    const next = { ...a, ...patch };
    setA(next);
    if (step < 4) setStep(step + 1);
    else run(next);
  };

  async function run(ans: Answers) {
    setLoading(true); setError(null);
    const fmt = FORMATS.find((f) => f.id === ans.format);
    const query = [
      ans.language ? LANGUAGE_META[ans.language].label.toLowerCase() : "язык",
      ans.level, ans.goal, fmt?.q,
      ans.budget ? `до ${ans.budget} тенге за урок` : "",
    ].filter(Boolean).join(", ");
    try {
      const res = await fetch("/api/ai/search", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, scope: ans.format ?? "all" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Не удалось подобрать");
      setResult(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const reset = () => { setStep(0); setA({}); setResult(null); setError(null); setShowAllLangs(false); };
  const close = () => { onClose(); setTimeout(reset, 300); };
  const opt = "group flex items-center gap-3 rounded-2xl border bg-card p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg";
  const langs = showAllLangs ? LANGUAGES : FEATURED_LANGUAGES;

  return (
    <Modal open={open} onClose={close} className="sm:max-w-3xl">
      {result ? (
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary"><Sparkles className="h-4 w-4" /> Ваш персональный подбор</div>
          <h2 className="font-display mb-3 text-xl font-semibold sm:text-2xl">Топ-{result.results.length} для вас</h2>
          <div className="mb-5 flex flex-wrap gap-1.5">{result.chips.map((c) => <span key={c} className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{c}</span>)}</div>
          {result.results.length ? (
            <div className="grid gap-4 md:grid-cols-3">
              {result.results.map((r, i) => <ItemCard key={r.item.id} item={r.item} rank={i + 1} reason={r.reason} compact onOpen={(it) => { close(); onOpen(it); }} />)}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">По таким условиям пока ничего нет. Попробуйте увеличить бюджет или выбрать «Не важно» в формате.</p>
          )}
          <button onClick={reset} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><RotateCcw className="h-4 w-4" /> Пройти заново</button>
        </div>
      ) : (
        <div>
          <div className="mb-6 pr-8">
            <div className="mb-3 flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Шаг {step + 1} из 5</span>
              {step > 0 && !loading && <button onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1 hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" /> Назад</button>}
            </div>
            <div className="flex gap-1.5" aria-hidden>
              {STEP_TITLES.map((_, i) => <div key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-[linear-gradient(90deg,#3b82f6,#7c3aed)]" : "bg-muted")} />)}
            </div>
          </div>
          <h2 className="font-display mb-5 text-xl font-semibold sm:text-2xl">{STEP_TITLES[step]}</h2>

          {loading ? (
            <div className="grid place-items-center gap-3 py-16 text-sm text-muted-foreground"><Loader2 className="h-8 w-8 animate-spin text-primary" />Анализирую каталог…</div>
          ) : step === 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {langs.map((l) => (
                  <button key={l} onClick={() => pick({ language: l })} className={opt}>
                    <Flag lang={l} className="text-3xl transition group-hover:scale-110" />
                    <span className="min-w-0"><span className="block truncate font-semibold">{LANGUAGE_META[l].label}</span><span className="block truncate text-xs text-muted-foreground">{LANGUAGE_META[l].native}</span></span>
                  </button>
                ))}
              </div>
              {!showAllLangs && (
                <button onClick={() => setShowAllLangs(true)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                  Показать все {LANGUAGES.length} языков <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </>
          ) : step === 1 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {GOALS.map((g) => (
                <button key={g.id} onClick={() => pick({ goal: g.id })} className={opt}>
                  <span className="text-2xl">{g.emoji}</span><span className="font-semibold">{g.label}</span>
                </button>
              ))}
            </div>
          ) : step === 2 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {LEVELS.map((l) => (
                <button key={l.label} onClick={() => pick({ level: l.id })} className={opt}>
                  <span><span className="block font-semibold">{l.label}</span><span className="text-xs text-muted-foreground">{l.hint}</span></span>
                </button>
              ))}
            </div>
          ) : step === 3 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {FORMATS.map((f) => (
                <button key={f.id} onClick={() => pick({ format: f.id })} className={opt}>
                  <span><span className="block font-semibold">{f.label}</span><span className="text-xs text-muted-foreground">{f.hint}</span></span>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {BUDGETS.map((b) => (
                <button key={b} onClick={() => pick({ budget: b })} className={cn(opt, "justify-center text-center")}>
                  <span className="font-semibold tabular-nums">{b ? `до ${formatKZT(b)}` : "Не важно"}</span>
                </button>
              ))}
            </div>
          )}
          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
        </div>
      )}
    </Modal>
  );
}

/** Banner that opens the quiz. */
export function QuizBanner({ onOpen }: { onOpen: (i: Item) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[hsl(265_90%_60%/.25)] blur-[90px]" />
        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"><Sparkles className="h-3.5 w-3.5" /> 1 минута</div>
            <h2 className="font-display mb-1 text-xl font-semibold sm:text-2xl">Не знаете, что написать в поиске?</h2>
            <p className="text-sm text-muted-foreground">Ответьте на 5 коротких вопросов — ИИ подберёт топ-3 варианта под вашу цель и бюджет.</p>
          </div>
          <button onClick={() => setOpen(true)} className="cta-gradient inline-flex h-12 shrink-0 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white">
            Пройти подбор <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <QuizModal open={open} onClose={() => setOpen(false)} onOpen={onOpen} />
    </>
  );
}
