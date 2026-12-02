import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { ItemGrid } from "@/components/item-grid";
import { Flag } from "@/components/flag";
import { Assistant } from "@/components/assistant-standalone";
import { CATEGORIES, CATEGORY_PLURAL, LANGUAGE_META, LANGUAGE_SLUG, languageFromSlug, type Language } from "@/lib/types";
import { formatKZT } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Props = { params: { language: string } };

const COPY: Record<Language, { h1: string; intro: string; exams: string; faq: [string, string][] }> = {
  en: {
    h1: "Английский язык: репетиторы, онлайн-школы и курсы",
    intro: "Подборка проверенных преподавателей и школ английского: от уровня с нуля до C2, Business English для IT, подготовка к IELTS и TOEFL, разговорные клубы. У каждого варианта — честные плюсы и минусы.",
    exams: "IELTS, TOEFL, Cambridge (KET, PET, CAE, CPE)",
    faq: [
      ["Сколько стоит урок английского с репетитором?", "В каталоге цены начинаются примерно от 4 500 ₸ за урок у русскоязычного преподавателя и от 12 000 ₸ у носителя языка."],
      ["Что выбрать: репетитора или онлайн-школу?", "Репетитор даёт индивидуальную программу и гибкий график. Школа — структуру, мини-группы и обычно ниже цену за час."],
      ["Сколько нужно готовиться к IELTS на 7.0?", "При уровне B2 обычно хватает 8–10 недель интенсивной подготовки с пробными тестами и проверкой Writing."],
    ],
  },
  es: {
    h1: "Испанский язык: репетиторы, онлайн-школы и курсы",
    intro: "Испанский для путешествий, релокации и работы: носители из Испании и Латинской Америки, подготовка к DELE, разговорные клубы. Сравните варианты по цене, уровню и отзывам.",
    exams: "DELE (A1–C2), SIELE",
    faq: [
      ["Можно ли выучить испанский с нуля для поездки?", "Да, базового разговорного уровня для путешествий обычно достигают за 10–20 занятий с преподавателем."],
      ["Какой испанский учить — европейский или латиноамериканский?", "Для Испании выбирайте европейский вариант, для США и Латинской Америки — латиноамериканский. Носители обоих вариантов понимают друг друга."],
      ["Нужен ли DELE для переезда?", "Для гражданства Испании нужен DELE A2. Для учёбы и работы чаще требуют B2."],
    ],
  },
  fr: {
    h1: "Французский язык: репетиторы, онлайн-школы и курсы",
    intro: "Французский с носителями и русскоязычными преподавателями: произношение, деловой французский, подготовка к DELF, DALF и TCF Canada для иммиграции.",
    exams: "DELF, DALF, TCF, TEF Canada",
    faq: [
      ["Какой экзамен нужен для иммиграции в Канаду?", "Для Express Entry и Квебека принимают TCF Canada и TEF Canada. Высокий балл по французскому даёт много дополнительных очков."],
      ["Сложно ли французское произношение?", "Это самая трудная часть для начинающих. Лучше с первых уроков заниматься с носителем или преподавателем с сертификатом FLE."],
      ["Сколько стоят занятия французским?", "В каталоге — от 3 000 ₸ за разговорный клуб и от 4 000 ₸ за урок с репетитором."],
    ],
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = languageFromSlug(params.language);
  if (!lang) return { title: "Не найдено" };
  return {
    title: COPY[lang].h1,
    description: COPY[lang].intro.slice(0, 160),
    alternates: { canonical: `/learn/${params.language}` },
    openGraph: { title: COPY[lang].h1, description: COPY[lang].intro.slice(0, 160) },
  };
}

export default async function LanguagePage({ params }: Props) {
  const lang = languageFromSlug(params.language);
  if (!lang) notFound();
  const meta = LANGUAGE_META[lang], copy = COPY[lang];
  const items = await db.listItems({ language: lang });
  const minPrice = Math.min(...items.filter((i) => i.price_unit === "lesson").map((i) => i.price));

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <SiteHeader lang={lang} />
      <main className="relative">
        <div className="mesh-bg pointer-events-none absolute inset-x-0 top-0 h-[30rem]" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
          <nav aria-label="Хлебные крошки" className="mb-8 flex items-center gap-1 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">Главная</Link><ChevronRight className="h-4 w-4" /><span className="text-foreground">{meta.label} язык</span>
          </nav>
          <header className="mb-10 max-w-3xl">
            <Flag lang={lang} className="mb-4 text-[44px]" />
            <h1 className="font-display mb-4 text-3xl font-semibold leading-tight [text-wrap:balance] sm:text-5xl">{copy.h1}</h1>
            <p className="text-lg text-muted-foreground">{copy.intro}</p>
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <div><dt className="text-muted-foreground">Вариантов</dt><dd className="font-display text-xl font-semibold">{items.length}</dd></div>
              {Number.isFinite(minPrice) && <div><dt className="text-muted-foreground">Урок от</dt><dd className="font-display text-xl font-semibold">{formatKZT(minPrice)}</dd></div>}
              <div><dt className="text-muted-foreground">Экзамены</dt><dd className="font-semibold">{copy.exams}</dd></div>
            </dl>
          </header>

          {CATEGORIES.map((c) => {
            const group = items.filter((i) => i.category === c);
            if (!group.length) return null;
            return (
              <section key={c} className="mb-12">
                <h2 className="font-display mb-5 text-xl font-semibold sm:text-2xl">{CATEGORY_PLURAL[c]}<span className="ml-2 text-base font-normal text-muted-foreground">{group.length}</span></h2>
                <ItemGrid items={group} />
              </section>
            );
          })}

          <section className="mx-auto max-w-3xl">
            <h2 className="font-display mb-5 text-xl font-semibold sm:text-2xl">Частые вопросы</h2>
            <div className="space-y-3">
              {copy.faq.map(([q, a]) => (
                <details key={q} className="glass group rounded-2xl p-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">{q}<ChevronRight className="h-4 w-4 shrink-0 transition group-open:rotate-90" /></summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
      <Assistant />
    </>
  );
}
