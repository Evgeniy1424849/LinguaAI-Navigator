import { isExample } from "@/lib/example";
import { db } from "@/lib/db";
import { ogImage, OG_SIZE } from "@/lib/og";
import { CATEGORY_LABEL, LANGUAGE_META, PRICE_UNIT_LABEL } from "@/lib/types";
import { formatKZT } from "@/lib/utils";

export const runtime = "nodejs";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: { slug: string } }) {
  const item = await db.getItemBySlug(params.slug);
  if (!item) return ogImage({ eyebrow: "LinguaAI Navigator", title: "Курс не найден" });
  return ogImage({
    lang: item.language,
    eyebrow: `${LANGUAGE_META[item.language].label} · ${CATEGORY_LABEL[item.category]}`,
    title: item.title,
    subtitle: `${isExample(item) ? "Пример карточки" : `Рейтинг ${item.rating} · ${item.reviews_count} отзывов`} · ${formatKZT(item.price)} ${PRICE_UNIT_LABEL[item.price_unit]}`,
  });
}
