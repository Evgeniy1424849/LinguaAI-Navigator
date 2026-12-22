"use client";
import { ArrowUpRight, FileText, Globe, Star } from "lucide-react";
import { EnrollButton } from "./lead-form";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
import { Modal } from "./ui/modal";
import { Flag } from "./flag";
import { ExampleNotice } from "./example-badge";
import { Badge } from "./ui/badge";
import { CATEGORY_LABEL, GOAL_LABEL, LANGUAGE_META, LEVEL_LABEL, PRICE_UNIT_LABEL, type Item } from "@/lib/types";
import { formatKZT } from "@/lib/utils";

export function ItemModal({ item, onClose }: { item: Item | null; onClose: () => void }) {
  if (!item) return null;
  const lang = LANGUAGE_META[item.language];
  return (
    <Modal open onClose={onClose}>
      <div className="absolute inset-x-0 top-0 h-32 rounded-t-3xl opacity-60" style={{ background: `linear-gradient(135deg, ${lang.color}55, transparent 70%)` }} />
      <div className="relative">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-card shadow-lg"><Flag lang={item.language} className="text-[30px]" /></span>
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{lang.label} · {CATEGORY_LABEL[item.category]}</div>
            <h2 className="font-display text-xl font-semibold sm:text-2xl">{item.title}</h2>
          </div>
        </div>
        <ExampleNotice item={item} className="mb-5" />
        <div className="mb-5 grid grid-cols-3 gap-2 text-center">
          {[
            ["Цена", <>{formatKZT(item.price)}<span className="block text-[11px] font-normal text-muted-foreground">{PRICE_UNIT_LABEL[item.price_unit]}</span></>],
            ["Рейтинг", <span key="r" className="inline-flex items-center gap-1"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{item.rating}<span className="block text-[11px] font-normal text-muted-foreground">{item.reviews_count} отз.</span></span>],
            ["Уровень", <span key="l" className="text-sm">{LEVEL_LABEL[item.level]}</span>],
          ].map(([k, v], i) => (
            <div key={i} className="rounded-2xl border bg-muted/40 p-3">
              <div className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">{k}</div>
              <div className="font-semibold">{v}</div>
            </div>
          ))}
        </div>
        <p className="mb-5 leading-relaxed text-muted-foreground">{item.description}</p>
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm"><div className="mb-1 font-semibold">💡 Плюсы</div>{item.ai_summary.pros}</div>
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm"><div className="mb-1 font-semibold">⚠️ Минусы</div>{item.ai_summary.cons}</div>
        </div>
        <div className="mb-6 flex flex-wrap gap-1.5">
          {item.goals.map((g) => <Badge key={g} className="border-primary/30 bg-primary/10 text-primary">{GOAL_LABEL[g]}</Badge>)}
          {item.tags.map((t) => <Badge key={t}>{t}</Badge>)}
        </div>
        <EnrollButton item={item}
          className="cta-gradient flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-semibold text-white">
          Записаться <ArrowUpRight className="h-4 w-4" />
        </EnrollButton>
        <div className="mt-3 flex gap-2 text-sm">
          {!IS_DEMO && (
            <a href={`/catalog/${item.slug}`} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border font-medium transition hover:bg-muted">
              <FileText className="h-4 w-4" /> Страница курса
            </a>
          )}
          {item.link && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border font-medium transition hover:bg-muted">
              <Globe className="h-4 w-4" /> Сайт школы
            </a>
          )}
        </div>
        <p className="mt-3 text-center text-[11px] text-muted-foreground">Выжимка «плюсы/минусы» сгенерирована ИИ на основе описания и отзывов.</p>
      </div>
    </Modal>
  );
}
