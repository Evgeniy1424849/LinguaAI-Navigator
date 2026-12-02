import { db } from "@/lib/db";
import { json, parseBody, rateLimit } from "@/lib/api";
import { searchInput } from "@/lib/schemas";
import { describeIntent, parseIntent, rank, scopeItems } from "@/lib/navigator";
import { NAVIGATOR_SYSTEM, catalogContext, chatJSON, hasOpenAI } from "@/lib/openai";
import type { Recommendation } from "@/lib/types";

export const dynamic = "force-dynamic";

/** POST /api/ai/search { query } → top-3 recommendations */
export async function POST(req: Request) {
  const limited = rateLimit(req);
  if (limited) return limited;
  const body = await parseBody(req, searchInput);
  if ("error" in body) return body.error;
  const { query, scope } = body.data;

  const items = scopeItems(await db.listItems(), scope);
  const intent = parseIntent(query);
  let results: Recommendation[] = rank(items, intent, 3);
  let summary = `Подобрал ${results.length} варианта по вашему запросу.`;
  let engine: "openai" | "local" = "local";

  if (hasOpenAI()) {
    try {
      const out = await chatJSON<{ summary: string; picks: { id: string; reason: string }[] }>([
        { role: "system", content: `${NAVIGATOR_SYSTEM}\n\nКАТАЛОГ (id | название | язык | тип | уровень | цели | цена | рейтинг | теги | плюсы | минусы):\n${catalogContext(items)}` },
        { role: "user", content: `Запрос: "${query}". Выбери топ-3. Верни JSON: {"summary": "1-2 предложения", "picks": [{"id": "...", "reason": "почему подходит, 1 предложение"}]}` },
      ]);
      const picked = out.picks
        .map((p, idx) => {
          const item = items.find((i) => i.id === p.id);
          return item ? { item, reason: p.reason, score: 100 - idx } : null;
        })
        .filter(Boolean) as Recommendation[];
      if (picked.length) {
        results = picked.slice(0, 3);
        summary = out.summary;
        engine = "openai";
      }
    } catch (e) {
      console.warn("[ai/search] OpenAI failed, using local engine:", (e as Error).message);
    }
  }

  await db.logChat({ kind: "search", user_query: query, ai_response: summary, item_ids: results.map((r) => r.item.id), engine });
  return json({ intent, chips: describeIntent(intent), summary, results, engine });
}
