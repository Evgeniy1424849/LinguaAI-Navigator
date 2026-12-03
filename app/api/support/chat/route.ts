import { db } from "@/lib/db";
import { json, parseBody, rateLimit } from "@/lib/api";
import { supportChatInput } from "@/lib/schemas";
import { SUPPORT_SYSTEM, localSupportAnswer } from "@/lib/support";
import { chatJSON, hasOpenAI } from "@/lib/openai";

export const dynamic = "force-dynamic";

/** POST /api/support/chat { messages } → { answer, handoff, engine }. AI help desk grounded in the FAQ. */
export async function POST(req: Request) {
  const limited = rateLimit(req);
  if (limited) return limited;
  const body = await parseBody(req, supportChatInput);
  if ("error" in body) return body.error;
  const { messages } = body.data;
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

  let { answer, handoff } = localSupportAnswer(lastUser);
  let engine: "openai" | "local" = "local";
  if (hasOpenAI()) {
    try {
      const out = await chatJSON<{ answer: string; handoff: boolean }>([{ role: "system", content: SUPPORT_SYSTEM }, ...messages.slice(-10)]);
      if (out.answer) { answer = out.answer; handoff = Boolean(out.handoff); engine = "openai"; }
    } catch (e) {
      console.warn("[support/chat] OpenAI failed, using knowledge base:", (e as Error).message);
    }
  }
  await db.logChat({ kind: "support", user_query: lastUser, ai_response: answer, item_ids: [], engine });
  return json({ answer, handoff, engine });
}
