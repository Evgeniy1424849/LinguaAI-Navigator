"use client";
import { ArrowUpRight, Star } from "lucide-react";
import { Tilt } from "./tilt";
import { Flag } from "./flag";
import { EnrollButton } from "./lead-form";
import { SaveButtons } from "./save-buttons";
import { ExampleBadge } from "@/components/example-badge";
import { Badge } from "./ui/badge";
import { CATEGORY_LABEL, LANGUAGE_META, PRICE_UNIT_LABEL, type Item } from "@/lib/types";
import { cn, formatKZT } from "@/lib/utils";

export function ItemCard({ item, onOpen, reason, rank, compact }: { item: Item; onOpen: (i: Item) => void; reason?: string; rank?: number; compact?: boolean }) {
  const lang = LANGUAGE_META[item.language];
  return (
    <Tilt className="h-full rounded-2xl">
      <article className={cn("glass relative flex h-full flex-col rounded-2xl p-5 transition-shadow hover:shadow-2xl", rank === 1 && "ring-1 ring-primary/40")}>
        <div className="tilt-inner flex h-full flex-col">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: `${lang.color}1f` }}><Flag lang={item.language} className="text-[22px]" /></span>
              <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {CATEGORY_LABEL[item.category]}
                <div className="normal-case tracking-normal">{item.level === "All" ? "Любой уровень" : item.level}</div>
              </div>
            </div>
            {rank ? (
              <span className="rounded-full bg-[linear-gradient(110deg,hsl(var(--primary)),hsl(var(--accent)))] px-2.5 py-1 text-[11px] font-bold text-white">#{rank} AI-выбор</span>
            ) : (
              <span className="flex items-center gap-1 text-sm font-semibold"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{item.rating.toFixed(1)}<span className="text-xs font-normal text-muted-foreground">({item.reviews_count})</span></span>
            )}
          </div>

          <ExampleBadge item={item} className="mb-1.5 self-start" />
          <h3 className="mb-1 text-base font-semibold leading-snug">{item.title}</h3>
          <div className="mb-3 text-lg font-bold">
            {formatKZT(item.price)} <span className="text-xs font-normal text-muted-foreground">{PRICE_UNIT_LABEL[item.price_unit]}</span>
          </div>

          {!compact && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {item.tags.slice(0, 3).map((t) => <Badge key={t}>{t}</Badge>)}
            </div>
          )}

          {reason && <p className="mb-3 rounded-xl bg-primary/10 p-3 text-xs leading-relaxed text-foreground/90">🎯 {reason}</p>}

          <div className="mb-4 space-y-1.5 rounded-xl border border-dashed bg-muted/40 p-3 text-xs leading-relaxed">
            <p><span className="font-semibold">💡 Плюсы:</span> <span className="text-muted-foreground">{item.ai_summary.pros}</span></p>
            <p><span className="font-semibold">⚠️ Минусы:</span> <span className="text-muted-foreground">{item.ai_summary.cons}</span></p>
          </div>

          <div className="mt-auto flex flex-wrap gap-2">
            <SaveButtons item={item} />
            <button onClick={() => onOpen(item)} className="h-9 min-w-[6.5rem] flex-1 whitespace-nowrap rounded-xl border bg-card/60 px-3 text-sm font-medium transition hover:bg-muted">Подробнее</button>
            <EnrollButton item={item}
              className="inline-flex h-9 min-w-[7.5rem] flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-foreground px-3 text-sm font-medium text-background transition hover:opacity-85">
              Записаться <ArrowUpRight className="h-3.5 w-3.5" />
            </EnrollButton>
          </div>
        </div>
      </article>
    </Tilt>
  );
}
