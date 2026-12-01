import { db } from "@/lib/db";
import { json, parseBody, rateLimit } from "@/lib/api";
import { chatInput } from "@/lib/schemas";
import { localAnswer } from "@/lib/navigator";
import { NAVIGATOR_SYSTEM, catalogContext, chatJSON, hasOpenAI } from "@/lib/openai";

export const dynamic = "force-dynamic";

/** POST /api/ai/chat { messages: [{role, content}] } → { answer, items } */
export async function POST(req: Request) {
  const limited = rateLimit(req);
  if (limited) return limited;
  const body = await parseBody(req, chatInput);
  if ("error" in body) return body.error;
  const { messages } = body.data;

  const items = await db.listItems();
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  // Local engine looks at the whole user-side conversation so follow-ups keep context.
  const userContext = messages.filter((m) => m.role === "user").map((m) => m.content).join(". ");
  let { answer, ids } = localAnswer(userContext, items);
  let engine: "openai" | "local" = "local";

  if (hasOpenAI()) {
    try {
      const out = await chatJSON<{ answer: string; item_ids: string[] }>([
        { role: "system", content: `${NAVIGATOR_SYSTEM}\nВерни JSON: {"answer": "ответ в markdown, без id в тексте, названия выделяй **жирным**", "item_ids": ["до 3 id рекомендованных элементов"]}\n\nКАТАЛОГ:\n${catalogContext(items)}` },
        ...messages,
      ]);
      answer = out.answer;
      ids = out.item_ids.filter((id) => items.some((i) => i.id === id)).slice(0, 3);
      engine = "openai";
    } catch (e) {
      console.warn("[ai/chat] OpenAI failed, using local engine:", (e as Error).message);
    }
  }

  await db.logChat({ kind: "chat", user_query: lastUser, ai_response: answer, item_ids: ids, engine });
  return json({ answer, items: ids.map((id) => items.find((i) => i.id === id)!), engine });
}
