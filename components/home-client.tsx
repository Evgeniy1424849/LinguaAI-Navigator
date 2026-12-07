"use client";
import { useEffect, useState } from "react";
import { Brain, Filter, MessageSquareText } from "lucide-react";
import { Header } from "./header";
import { Footer } from "./footer";
import { Hero } from "./hero";
import { Catalog } from "./catalog";
import { Assistant } from "./assistant";
import { ItemModal } from "./item-modal";
import { Tilt } from "./tilt";
import { QuizBanner } from "./quiz";
import { SavedLayer } from "./saved-layer";
import Link from "next/link";
import { GraduationCap, LifeBuoy } from "lucide-react";
import { openSupport } from "@/lib/site";
import type { Item, Language } from "@/lib/types";

const STEPS = [
  { icon: MessageSquareText, title: "Опишите задачу", text: "Своими словами: язык, уровень, цель, бюджет. Без десятка фильтров." },
  { icon: Brain, title: "ИИ анализирует каталог", text: "Навигатор сопоставляет запрос с карточками, отзывами и ценами." },
  { icon: Filter, title: "Получите топ-3", text: "С аргументами, плюсами и минусами — и сразу записывайтесь." },
];

export function HomeClient({ items }: { items: Item[] }) {
  const [lang, setLang] = useState<Language | null>(null);
  const [open, setOpen] = useState<Item | null>(null);

  // The AI agent can filter the catalog by language.
  useEffect(() => {
    const on = (e: Event) => setLang((e as CustomEvent<Language | null>).detail);
    window.addEventListener("lingua:set-lang", on);
    return () => window.removeEventListener("lingua:set-lang", on);
  }, []);

  return (
    <>
      <Header lang={lang} setLang={setLang} />
      <main>
        <Hero items={items} lang={lang} setLang={setLang} onOpen={setOpen} />

        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:pt-24">
          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Tilt key={s.title} className="rounded-2xl">
                <div className="glass h-full rounded-2xl p-6">
                  <div className="tilt-inner">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><s.icon className="h-5 w-5" /></span>
                      <span className="font-display text-4xl font-semibold text-muted-foreground/20">0{i + 1}</span>
                    </div>
                    <h3 className="mb-1 font-semibold">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.text}</p>
                  </div>
                </div>
              </Tilt>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6"><QuizBanner onOpen={setOpen} /></section>

        <Catalog items={items} lang={lang} setLang={setLang} onOpen={setOpen} />

        <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-20 sm:px-6 md:grid-cols-2">
          <div className="glass flex flex-col items-start gap-4 rounded-3xl p-6 sm:p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><GraduationCap className="h-6 w-6" /></span>
            <div><h2 className="font-display mb-1 text-xl font-semibold">Преподаёте или у вас школа?</h2>
              <p className="text-sm text-muted-foreground">Разместите карточку бесплатно — ИИ будет рекомендовать вас подходящим ученикам.</p></div>
            <Link href="/partners" className="mt-auto inline-flex h-11 items-center rounded-xl bg-foreground px-5 text-sm font-semibold text-background">Стать партнёром</Link>
          </div>
          <div className="glass flex flex-col items-start gap-4 rounded-3xl p-6 sm:p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600"><LifeBuoy className="h-6 w-6" /></span>
            <div><h2 className="font-display mb-1 text-xl font-semibold">Остались вопросы?</h2>
              <p className="text-sm text-muted-foreground">ИИ-поддержка отвечает круглосуточно, а оператор подключится, если нужно.</p></div>
            <div className="mt-auto flex flex-wrap gap-2">
              <button onClick={openSupport} className="cta-gradient inline-flex h-11 items-center rounded-xl px-5 text-sm font-semibold text-white">Спросить поддержку</button>
              <Link href="/support" className="inline-flex h-11 items-center rounded-xl border px-5 text-sm font-semibold">Центр помощи</Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <Assistant onOpen={setOpen} />
      <ItemModal item={open} onClose={() => setOpen(null)} />
      <SavedLayer items={items} onOpen={setOpen} />
    </>
  );
}
