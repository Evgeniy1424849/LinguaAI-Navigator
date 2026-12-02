"use client";
import { useState } from "react";
import { Brain, Filter, MessageSquareText } from "lucide-react";
import { Header, Logo } from "./header";
import { Hero } from "./hero";
import { Catalog } from "./catalog";
import { Assistant } from "./assistant";
import { ItemModal } from "./item-modal";
import { Tilt } from "./tilt";
import type { Item, Language } from "@/lib/types";

const STEPS = [
  { icon: MessageSquareText, title: "Опишите задачу", text: "Своими словами: язык, уровень, цель, бюджет. Без десятка фильтров." },
  { icon: Brain, title: "ИИ анализирует каталог", text: "Навигатор сопоставляет запрос с карточками, отзывами и ценами." },
  { icon: Filter, title: "Получите топ-3", text: "С аргументами, плюсами и минусами — и сразу записывайтесь." },
];

export function HomeClient({ items }: { items: Item[] }) {
  const [lang, setLang] = useState<Language | null>(null);
  const [open, setOpen] = useState<Item | null>(null);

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

        <Catalog items={items} lang={lang} onOpen={setOpen} />
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <Logo />
          <p>© {new Date().getFullYear()} LinguaAI Navigator · 🇬🇧 🇪🇸 🇫🇷 · Демо-данные</p>
        </div>
      </footer>

      <Assistant onOpen={setOpen} />
      <ItemModal item={open} onClose={() => setOpen(null)} />
    </>
  );
}
