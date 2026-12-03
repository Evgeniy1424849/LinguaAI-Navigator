"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Clock, Headset, LifeBuoy, MessageCircle, Search, Sparkles } from "lucide-react";
import { FAQ, FAQ_TOPICS, searchFaq, type FaqTopic } from "@/lib/support";
import { SITE, openSupport, supportChannels } from "@/lib/site";
import { ContactForm } from "../contact-form";
import { cn } from "@/lib/utils";

export function SupportPage() {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<FaqTopic | "all">("all");
  const channels = supportChannels();
  const list = useMemo(() => {
    if (q.trim().length > 1) {
      const hits = searchFaq(q, 8);
      const needle = q.toLowerCase();
      const plain = FAQ.filter((f) => (f.q + f.a).toLowerCase().includes(needle) && !hits.includes(f));
      return [...hits, ...plain];
    }
    return topic === "all" ? FAQ : FAQ.filter((f) => f.topic === topic);
  }, [q, topic]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
      <header className="mx-auto mb-10 max-w-2xl text-center">
        <span className="mb-4 inline-grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><LifeBuoy className="h-7 w-7" /></span>
        <h1 className="font-display mb-3 text-3xl font-semibold sm:text-5xl">Центр помощи</h1>
        <p className="mb-6 text-muted-foreground">Ответы на частые вопросы, ИИ-ассистент 24/7 и живая поддержка в рабочее время.</p>
        <div className="glass flex items-center gap-2 rounded-2xl p-2">
          <Search className="ml-2 h-5 w-5 shrink-0 text-muted-foreground" />
          <input id="faq-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Например: как оплатить, возврат, не перезвонили"
            className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none" aria-label="Поиск по вопросам" />
        </div>
      </header>

      <div className="mb-12 grid gap-4 md:grid-cols-3">
        <button onClick={openSupport} className="glass group rounded-2xl p-5 text-left transition hover:-translate-y-0.5">
          <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--accent)))] text-white"><Sparkles className="h-5 w-5" /></span>
          <div className="mb-1 font-semibold">Спросить ИИ-ассистента</div>
          <p className="text-sm text-muted-foreground">Отвечает мгновенно, круглосуточно. Подключит оператора, если нужно.</p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">Открыть чат <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
        </button>
        <a href="#contact" className="glass group rounded-2xl p-5 transition hover:-translate-y-0.5">
          <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><Headset className="h-5 w-5" /></span>
          <div className="mb-1 font-semibold">Написать оператору</div>
          <p className="text-sm text-muted-foreground">Заявка, оплата, спорная ситуация со школой — разберёмся лично.</p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">К форме <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
        </a>
        <div className="glass rounded-2xl p-5">
          <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600"><Clock className="h-5 w-5" /></span>
          <div className="mb-1 font-semibold">Часы работы</div>
          <p className="text-sm text-muted-foreground">{SITE.hours}. Мы {SITE.responseTime}.</p>
          {channels.length > 0 && (
            <div className="mt-3 space-y-1 text-sm">
              {channels.map((c) => <a key={c.id} href={c.href} target="_blank" rel="noreferrer" className="block font-medium hover:text-primary">{c.label}: {c.value}</a>)}
            </div>
          )}
        </div>
      </div>

      <section className="mb-16">
        <h2 className="font-display mb-4 text-xl font-semibold sm:text-2xl">Частые вопросы</h2>
        {!q && (
          <div className="no-scrollbar -mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {(["all", ...Object.keys(FAQ_TOPICS)] as (FaqTopic | "all")[]).map((t) => (
              <button key={t} onClick={() => setTopic(t)}
                className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition", topic === t ? "border-transparent bg-foreground text-background" : "text-muted-foreground hover:border-primary/50")}>
                {t === "all" ? "Все" : FAQ_TOPICS[t]}
              </button>
            ))}
          </div>
        )}
        <div className="space-y-3">
          {list.map((f) => (
            <details key={f.id} className="glass group rounded-2xl p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                <span><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-primary">{FAQ_TOPICS[f.topic]}</span>{f.q}</span>
                <ChevronRight className="h-4 w-4 shrink-0 transition group-open:rotate-90" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
          {list.length === 0 && (
            <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">
              Ничего не нашли по запросу «{q}».{" "}
              <button onClick={openSupport} className="font-semibold text-primary hover:underline">Спросите ИИ-ассистента</button> или напишите оператору ниже.
            </div>
          )}
        </div>
      </section>

      <section id="contact" className="grid scroll-mt-24 gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="font-display mb-3 text-xl font-semibold sm:text-2xl">Не нашли ответ?</h2>
          <p className="mb-5 text-muted-foreground">Опишите вопрос — оператор ответит по указанному контакту. Если речь о конкретной заявке, укажите название курса.</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Мы никогда не просим данные карты или коды из SMS.</li>
            <li className="flex gap-2"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Преподаёте или у вас школа? <Link href="/partners" className="font-medium text-foreground hover:text-primary">Заявка на размещение →</Link></li>
          </ul>
        </div>
        <div className="glass rounded-3xl p-6"><ContactForm kind="support" /></div>
      </section>
    </div>
  );
}
