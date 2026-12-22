"use client";
import { ExampleBadge } from "@/components/example-badge";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, GitCompareArrows, Heart, Star, Trash2, X } from "lucide-react";
import { Modal } from "./ui/modal";
import { Flag } from "./flag";
import { EnrollButton } from "./lead-form";
import { useCatalog, useCompare, useFavorites } from "@/lib/saved";
import { CATEGORY_LABEL, GOAL_LABEL, LANGUAGE_META, LEVEL_LABEL, PRICE_UNIT_LABEL, type Item } from "@/lib/types";
import { cn, formatKZT } from "@/lib/utils";

/** Floating compare bar + compare table + favorites panel. Mount once per page. */
export function SavedLayer({ items: initial, onOpen }: { items?: Item[]; onOpen: (i: Item) => void }) {
  const fav = useFavorites();
  const cmp = useCompare();
  const [favOpen, setFavOpen] = useState(false);
  const [cmpOpen, setCmpOpen] = useState(false);
  const catalog = useCatalog(fav.ids.length + cmp.ids.length > 0 || favOpen, initial);

  useEffect(() => {
    const open = () => setFavOpen(true);
    const openCmp = () => setCmpOpen(true);
    window.addEventListener("lingua:open-favorites", open);
    window.addEventListener("lingua:open-compare", openCmp);
    return () => { window.removeEventListener("lingua:open-favorites", open); window.removeEventListener("lingua:open-compare", openCmp); };
  }, []);

  const byId = useMemo(() => new Map((catalog ?? []).map((i) => [i.id, i])), [catalog]);
  const favItems = fav.ids.map((id) => byId.get(id)).filter(Boolean) as Item[];
  const cmpItems = cmp.ids.map((id) => byId.get(id)).filter(Boolean) as Item[];

  return (
    <>
      {cmpItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] pr-24 sm:pr-4 pointer-events-none">
          <div className="glass pointer-events-auto flex max-w-full items-center gap-2 rounded-2xl p-2 pl-3 shadow-2xl animate-fade-up">
            <GitCompareArrows className="hidden h-4 w-4 shrink-0 text-primary sm:block" />
            <div className="flex min-w-0 gap-1.5 overflow-x-auto no-scrollbar">
              {cmpItems.map((i) => (
                <span key={i.id} className="flex shrink-0 items-center gap-1.5 rounded-xl border bg-card px-2 py-1 text-xs font-medium">
                  <Flag lang={i.language} /> <span className="max-w-[9rem] truncate">{i.title.split(" — ")[0]}</span>
                  <button onClick={() => cmp.remove(i.id)} aria-label="Убрать" className="text-muted-foreground hover:text-foreground"><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
            <button onClick={() => setCmpOpen(true)} disabled={cmpItems.length < 2}
              className="cta-gradient h-9 shrink-0 rounded-xl px-3 text-xs font-semibold text-white disabled:opacity-60 sm:px-4 sm:text-sm">
              {cmpItems.length < 2 ? "Добавьте ещё 1" : `Сравнить (${cmpItems.length})`}
            </button>
          </div>
        </div>
      )}

      {/* Compare table */}
      <Modal open={cmpOpen && cmpItems.length > 0} onClose={() => setCmpOpen(false)} className="sm:max-w-5xl">
        <h2 className="font-display mb-1 text-xl font-semibold">Сравнение</h2>
        <p className="mb-5 text-sm text-muted-foreground">Лучшее значение в строке подсвечено.</p>
        <CompareTable items={cmpItems} onOpen={(i) => { setCmpOpen(false); onOpen(i); }} onRemove={cmp.remove} />
        <button onClick={() => { cmp.clear(); setCmpOpen(false); }} className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          <Trash2 className="h-3.5 w-3.5" /> Очистить сравнение
        </button>
      </Modal>

      {/* Favorites */}
      <Modal open={favOpen} onClose={() => setFavOpen(false)} className="sm:max-w-lg">
        <h2 className="font-display mb-1 flex items-center gap-2 text-xl font-semibold"><Heart className="h-5 w-5 fill-pink-500 text-pink-500" /> Избранное</h2>
        <p className="mb-5 text-sm text-muted-foreground">Сохраняется в этом браузере, регистрация не нужна.</p>
        {favItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            Пока пусто. Нажмите <Heart className="inline h-4 w-4 align-[-3px]" /> на карточке, чтобы сохранить вариант.
          </div>
        ) : (
          <div className="space-y-2">
            {favItems.map((i) => (
              <div key={i.id} className="flex items-center gap-3 rounded-2xl border bg-card p-3">
                <Flag lang={i.language} className="text-2xl" />
                <button onClick={() => { setFavOpen(false); onOpen(i); }} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-semibold hover:text-primary">{i.title}</span>
                  <ExampleBadge item={i} className="mr-1.5" /><span className="text-xs text-muted-foreground">{CATEGORY_LABEL[i.category]} · {formatKZT(i.price)} {PRICE_UNIT_LABEL[i.price_unit]} · ★ {i.rating}</span>
                </button>
                <button onClick={() => cmp.toggle(i.id)} title="Сравнить" aria-label="Сравнить"
                  className={cn("grid h-8 w-8 place-items-center rounded-lg border", cmp.has(i.id) ? "border-primary/50 text-primary" : "text-muted-foreground hover:text-primary")}>
                  <GitCompareArrows className="h-4 w-4" />
                </button>
                <button onClick={() => fav.remove(i.id)} title="Удалить" aria-label="Удалить из избранного" className="grid h-8 w-8 place-items-center rounded-lg border text-muted-foreground hover:text-red-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  );
}

function CompareTable({ items, onOpen, onRemove }: { items: Item[]; onOpen: (i: Item) => void; onRemove: (id: string) => void }) {
  const lessonPrices = items.filter((i) => i.price_unit === "lesson").map((i) => i.price);
  const minLesson = lessonPrices.length > 1 ? Math.min(...lessonPrices) : null;
  const maxRating = Math.max(...items.map((i) => Number(i.rating)));
  const maxReviews = Math.max(...items.map((i) => i.reviews_count));
  const best = "bg-emerald-500/10 font-semibold text-emerald-700 dark:text-emerald-400";

  const rows: [string, (i: Item) => React.ReactNode, ((i: Item) => boolean)?][] = [
    ["Цена", (i) => <>{formatKZT(i.price)} <span className="text-xs font-normal text-muted-foreground">{PRICE_UNIT_LABEL[i.price_unit]}</span></>, (i) => minLesson !== null && i.price_unit === "lesson" && i.price === minLesson],
    ["Рейтинг", (i) => <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{i.rating}</span>, (i) => items.length > 1 && Number(i.rating) === maxRating],
    ["Отзывов", (i) => i.reviews_count, (i) => items.length > 1 && i.reviews_count === maxReviews],
    ["Формат", (i) => CATEGORY_LABEL[i.category]],
    ["Уровень", (i) => LEVEL_LABEL[i.level]],
    ["Цели", (i) => i.goals.map((g) => GOAL_LABEL[g]).join(", ")],
    ["💡 Плюсы", (i) => <span className="text-xs leading-relaxed">{i.ai_summary.pros}</span>],
    ["⚠️ Минусы", (i) => <span className="text-xs leading-relaxed">{i.ai_summary.cons}</span>],
  ];

  return (
    <div className="-mx-6 overflow-x-auto px-6">
      <table className="w-full min-w-[640px] border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            <th className="w-28" />
            {items.map((i) => (
              <th key={i.id} className="p-2 text-left align-top font-normal">
                <div className="relative rounded-2xl border bg-muted/40 p-3">
                  <button onClick={() => onRemove(i.id)} aria-label="Убрать из сравнения" className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"><X className="h-3.5 w-3.5" /></button>
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground"><Flag lang={i.language} />{LANGUAGE_META[i.language].label}</div>
                  <button onClick={() => onOpen(i)} className="pr-4 text-left text-sm font-semibold leading-snug hover:text-primary">{i.title}</button>
                  <div><ExampleBadge item={i} className="mt-1.5" /></div>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, cell, isBest]) => (
            <tr key={label}>
              <th scope="row" className="border-t p-3 text-left align-top text-xs font-medium text-muted-foreground">{label}</th>
              {items.map((i) => <td key={i.id} className={cn("border-t p-3 align-top tabular-nums", isBest?.(i) && best)}>{cell(i)}</td>)}
            </tr>
          ))}
          <tr>
            <td />
            {items.map((i) => (
              <td key={i.id} className="p-2">
                <EnrollButton item={i} className="inline-flex h-10 w-full items-center justify-center gap-1 rounded-xl bg-foreground text-sm font-semibold text-background hover:opacity-85">
                  Записаться <ArrowUpRight className="h-3.5 w-3.5" />
                </EnrollButton>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
