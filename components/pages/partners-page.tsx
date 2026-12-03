"use client";
import { BadgeCheck, BarChart3, Bot, ChevronRight, Inbox, Rocket, Users } from "lucide-react";
import { FAQ } from "@/lib/support";
import { LANGUAGES } from "@/lib/types";
import { ContactForm } from "../contact-form";

const BENEFITS = [
  { icon: Users, title: "Мотивированные ученики", text: "К вам приходят люди с понятной целью, уровнем и бюджетом — ИИ уже сопоставил их запрос с вашим профилем." },
  { icon: Bot, title: "ИИ рассказывает о вас", text: "Навигатор объясняет ученику, почему вы подходите, и показывает сильные стороны вашей программы." },
  { icon: Inbox, title: "Заявки сразу в Telegram", text: "Имя, контакт, удобное время и цель — без посредников и колл-центров." },
  { icon: BarChart3, title: "Честный рейтинг", text: "Место в выдаче зависит от соответствия запросу и отзывов, а не от бюджета на рекламу." },
];
const STEPS = [
  { title: "Оставьте заявку", text: "Пара минут: кто вы, какие языки и форматы." },
  { title: "Проверка профиля", text: "Смотрим квалификацию, сертификаты и отзывы — 1–2 рабочих дня." },
  { title: "Карточка в каталоге", text: "Публикуем карточку с ИИ-выжимкой плюсов и минусов и подключаем заявки." },
];

export function PartnersPage() {
  const faq = FAQ.filter((f) => ["partner", "ai-paid", "ai-how", "free"].includes(f.id));
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
      <header className="mb-12 grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1 text-xs font-medium backdrop-blur"><Rocket className="h-3.5 w-3.5 text-primary" /> Для школ и репетиторов</div>
          <h1 className="font-display mb-4 text-3xl font-semibold leading-tight sm:text-5xl">Получайте учеников, которые <span className="text-gradient">уже выбрали вас</span></h1>
          <p className="mb-6 text-lg text-muted-foreground">Разместите школу, клуб или профиль репетитора в каталоге LinguaAI Navigator — ИИ будет рекомендовать вас тем, кому вы действительно подходите.</p>
          <div className="flex flex-wrap gap-3">
            <a href="#apply" className="cta-gradient inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white">Разместиться бесплатно <ChevronRight className="h-4 w-4" /></a>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-3">
          {[[String(LANGUAGES.length), "языков в каталоге"], ["0 ₸", "размещение на старте"], ["24/7", "ИИ-подбор учеников"]].map(([n, l]) => (
            <div key={l} className="glass rounded-2xl p-4 text-center"><dt className="font-display text-2xl font-semibold sm:text-3xl">{n}</dt><dd className="mt-1 text-xs text-muted-foreground">{l}</dd></div>
          ))}
        </dl>
      </header>

      <section className="mb-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((b) => (
          <div key={b.title} className="glass rounded-2xl p-5">
            <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><b.icon className="h-5 w-5" /></span>
            <h3 className="mb-1 font-semibold">{b.title}</h3>
            <p className="text-sm text-muted-foreground">{b.text}</p>
          </div>
        ))}
      </section>

      <section className="mb-16">
        <h2 className="font-display mb-6 text-xl font-semibold sm:text-2xl">Как подключиться</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="glass relative rounded-2xl p-5">
              <span className="font-display absolute right-5 top-4 text-4xl font-semibold text-muted-foreground/20">0{i + 1}</span>
              <h3 className="mb-1 font-semibold">{s.title}</h3>
              <p className="text-sm text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="apply" className="grid scroll-mt-24 gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="font-display mb-3 text-xl font-semibold sm:text-2xl">Заявка на размещение</h2>
          <p className="mb-5 text-muted-foreground">Что мы проверяем перед публикацией:</p>
          <ul className="mb-8 space-y-2 text-sm">
            {["Опыт преподавания и образование", "Сертификаты (CELTA, DELE, HSK и др.) — если есть", "Реальные отзывы учеников", "Прозрачные цены и условия возврата"].map((t) => (
              <li key={t} className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-emerald-500" />{t}</li>
            ))}
          </ul>
          <div className="space-y-3">
            {faq.map((f) => (
              <details key={f.id} className="glass group rounded-2xl p-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold">{f.q}<ChevronRight className="h-4 w-4 shrink-0 transition group-open:rotate-90" /></summary>
                <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="glass self-start rounded-3xl p-6"><ContactForm kind="partner" /></div>
      </section>
    </div>
  );
}
