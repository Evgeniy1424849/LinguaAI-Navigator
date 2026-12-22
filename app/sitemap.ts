import type { MetadataRoute } from "next";
import { isExample } from "@/lib/example";
import { db } from "@/lib/db";
import { LANGUAGES, LANGUAGE_SLUG, siteUrl } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const items = await db.listItems({ sort: "new" });
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    ...LANGUAGES.map((l) => ({ url: `${base}/learn/${LANGUAGE_SLUG[l]}`, changeFrequency: "daily" as const, priority: 0.9 })),
    ...["support", "partners"].map((p) => ({ url: `${base}/${p}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...["privacy", "terms"].map((p) => ({ url: `${base}/${p}`, changeFrequency: "yearly" as const, priority: 0.2 })),
    ...items.filter((i) => !isExample(i)).map((i) => ({ url: `${base}/catalog/${i.slug}`, lastModified: i.created_at, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
