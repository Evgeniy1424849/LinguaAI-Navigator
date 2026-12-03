"use client";
import { useState } from "react";
import { GitCompareArrows, Heart } from "lucide-react";
import { COMPARE_MAX, useCompare, useFavorites } from "@/lib/saved";
import type { Item } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Heart (favorites) + compare toggles shown on every card. */
export function SaveButtons({ item, className }: { item: Item; className?: string }) {
  const fav = useFavorites();
  const cmp = useCompare();
  const [full, setFull] = useState(false);
  const isFav = fav.has(item.id), inCmp = cmp.has(item.id);
  const base = "relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition";
  return (
    <div className={cn("flex gap-2", className)}>
      <button type="button" aria-pressed={isFav} aria-label={isFav ? "Убрать из избранного" : "В избранное"} title={isFav ? "В избранном" : "В избранное"}
        onClick={() => fav.toggle(item.id)}
        className={cn(base, isFav ? "border-pink-500/40 bg-pink-500/10 text-pink-500" : "bg-card/60 text-muted-foreground hover:text-pink-500")}>
        <Heart className={cn("h-4 w-4 transition-transform", isFav && "scale-110 fill-current")} />
      </button>
      <button type="button" aria-pressed={inCmp} aria-label={inCmp ? "Убрать из сравнения" : "Добавить к сравнению"} title={inCmp ? "В сравнении" : "Сравнить"}
        onClick={() => { if (!cmp.toggle(item.id)) { setFull(true); setTimeout(() => setFull(false), 2200); } }}
        className={cn(base, inCmp ? "border-primary/50 bg-primary/10 text-primary" : "bg-card/60 text-muted-foreground hover:text-primary")}>
        <GitCompareArrows className="h-4 w-4" />
        {full && (
          <span role="status" className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-foreground px-2.5 py-1.5 text-[11px] font-medium text-background shadow-lg">
            Можно сравнить до {COMPARE_MAX} вариантов
          </span>
        )}
      </button>
    </div>
  );
}
