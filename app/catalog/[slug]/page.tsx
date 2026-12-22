import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronRight, Globe, ShieldCheck, Star } from "lucide-react";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { ItemGrid } from "@/components/item-grid";
import { EnrollButton } from "@/components/lead-form";
import { Flag } from "@/components/flag";
import { Badge } from "@/components/ui/badge";
import { Assistant } from "@/components/assistant-standalone";
import {
  CATEGORY_LABEL, GOAL_LABEL, LANGUAGE_META, LANGUAGE_SLUG, LEVEL_LABEL, PRICE_UNIT_LABEL, SITE_NAME, siteUrl,
} from "@/lib/types";
import { ExampleNotice } from "@/components/example-badge";
import { isExample } from "@/lib/example";
import { formatKZT } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await db.getItemBySlug(params.slug);
  if (!item) return { title: "Не найдено" };
  const lang = LANGUAGE_META[item.language];
  const title = `${item.title} — ${CATEGORY_LABEL[item.category].toLowerCase()}, ${lang.label.toLowerCase()} язык`;
  const description = `${isExample(item) ? "Пример карточки. " : ""}${item.description.slice(0, 140)}…${isExample(item) ? "" : ` Рейтинг ${item.rating}, ${item.reviews_count} отзывов.`} От ${formatKZT(item.price)} ${PRICE_UNIT_LABEL[item.price_unit]}.`;
  return {
    title,
    description,
    alternates: { canonical: `/catalog/${item.slug}` },
    openGraph: { title, description, type: "article", url: `/catalog/${item.slug}` },
    ...(isExample(item) && { robots: { index: false, follow: true } }),
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ItemPage({ params }: Props) {
  const item = await db.getItemBySlug(params.slug);
  if (!item) notFound();
  const lang = LANGUAGE_META[item.language];
  const similar = (await db.listItems({ language: item.language })).filter((i) => i.id !== item.id).slice(0, 3);

  // Structured data → rich results (stars, price) in Google
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: item.title,
    description: item.description,
    inLanguage: item.language,
    url: `${siteUrl()}/catalog/${item.slug}`,
    provider: { "@type": "Organization", name: item.title.split(" — ")[0] },
    // Never give search engines ratings of made-up listings.
    ...(!isExample(item) && item.reviews_count > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: item.rating, reviewCount: item.reviews_count, bestRating: 5 } }),
    offers: { "@type": "Offer", price: item.price, priceCurrency: "KZT", category: CATEGORY_LABEL[item.category] },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "online" },
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: siteUrl() },
      { "@type": "ListItem", position: 2, name: `${lang.label} язык`, item: `${siteUrl()}/learn/${LANGUAGE_SLUG[item.language]}` },
      { "@type": "ListItem", position: 3, name: item.title },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(isExample(item) ? [breadcrumbs] : [jsonLd, breadcrumbs]).replace(/</g, "\\u003c") }} />
      <SiteHeader lang={item.language} />
      <main className="relative">
        <div className="mesh-bg pointer-events-none absolute inset-x-0 top-0 h-[28rem]" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
          <nav aria-label="Хлебные крошки" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">Главная</Link><ChevronRight className="h-4 w-4" />
            <Link href={`/learn/${LANGUAGE_SLUG[item.language]}`} className="hover:text-foreground">{lang.label} язык</Link><ChevronRight className="h-4 w-4" />
            <span className="truncate text-foreground">{item.title}</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <article className="min-w-0">
              <div className="mb-5 flex items-center gap-4">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-card shadow-lg"><Flag lang={item.language} className="text-[36px]" /></span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{lang.label} · {CATEGORY_LABEL[item.category]}</div>
                  <h1 className="font-display text-2xl font-semibold leading-tight [text-wrap:balance] sm:text-4xl">{item.title}</h1>
                </div>
              </div>
              <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span className="inline-flex items-center gap-1 font-semibold"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{item.rating}<span className="font-normal text-muted-foreground">· {item.reviews_count} отзывов</span></span>
                <span className="text-muted-foreground">{LEVEL_LABEL[item.level]}</span>
                <span className="text-muted-foreground">Онлайн</span>
              </div>

              <ExampleNotice item={item} className="mb-6" />
              <section className="glass mb-6 rounded-2xl p-6">
                <h2 className="mb-3 text-lg font-semibold">О {item.category === "tutor" ? "преподавателе" : "программе"}</h2>
                <p className="leading-relaxed text-muted-foreground">{item.description}</p>
              </section>

              <section className="mb-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5"><h2 className="mb-1 font-semibold">💡 Плюсы</h2><p className="text-sm">{item.ai_summary.pros}</p></div>
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5"><h2 className="mb-1 font-semibold">⚠️ Минусы</h2><p className="text-sm">{item.ai_summary.cons}</p></div>
              </section>
              <p className="mb-6 -mt-3 text-xs text-muted-foreground">Плюсы и минусы — ИИ-выжимка по описанию и отзывам.</p>

              <section className="mb-6">
                <h2 className="mb-3 text-lg font-semibold">Подходит для</h2>
                <div className="flex flex-wrap gap-2">
                  {item.goals.map((g) => <Badge key={g} className="border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">{GOAL_LABEL[g]}</Badge>)}
                  {item.tags.map((t) => <Badge key={t} className="px-3 py-1 text-xs">{t}</Badge>)}
                </div>
              </section>
            </article>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="glass rounded-2xl p-6">
                <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Стоимость</div>
                <div className="mb-5 text-3xl font-bold">{formatKZT(item.price)} <span className="text-base font-normal text-muted-foreground">{PRICE_UNIT_LABEL[item.price_unit]}</span></div>
                <EnrollButton item={item} className="cta-gradient mb-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white">
                  Записаться <ArrowUpRight className="h-4 w-4" />
                </EnrollButton>
                {item.link && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-sm font-medium transition hover:bg-muted">
                    <Globe className="h-4 w-4" /> Сайт школы
                  </a>
                )}
                <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />Заявка бесплатная. Контакты передаются только выбранному преподавателю или школе.</p>
              </div>
            </aside>
          </div>

          {similar.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display mb-5 text-xl font-semibold sm:text-2xl">Похожие варианты</h2>
              <ItemGrid items={similar} />
            </section>
          )}
        </div>
      </main>
      <Footer />
      <Assistant />
    </>
  );
}
