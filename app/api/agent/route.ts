import { db } from "@/lib/db";
import { json, parseBody, rateLimit } from "@/lib/api";
import { agentInput } from "@/lib/schemas";
import { finish, newState, runLocalAgent, type AgentContext } from "@/lib/agent";
import { runOpenAIAgent } from "@/lib/agent-openai";
import { hasOpenAI } from "@/lib/openai";
import { notifyLead } from "@/lib/notify";

export const dynamic = "force-dynamic";

/** POST /api/agent { messages, shown_ids } → { answer, items, actions, steps, lead?, engine } */
export async function POST(req: Request) {
  const limited = rateLimit(req, 20);
  if (limited) return limited;
  const body = await parseBody(req, agentInput);
  if ("error" in body) return body.error;
  const { messages, shown_ids } = body.data;

  const items = await db.listItems();
  const ctx: AgentContext = {
    items,
    createLead: async (data) => {
      const lead = await db.createLead(data);
      await notifyLead(lead);
      return { id: lead.id };
    },
  };

  let result;
  if (hasOpenAI()) {
    const st = newState();
    try {
      result = await runOpenAIAgent(messages, ctx, shown_ids, st);
    } catch (e) {
      console.warn("[agent] OpenAI failed:", (e as Error).message);
      // If a request was already created, don't re-run tools (no duplicate leads): report what was done.
      if (st.lead) result = finish("Заявка отправлена ✅ Связь с ИИ прервалась, но всё сохранено.", ctx, st, "openai");
    }
  }
  result ??= await runLocalAgent(messages, ctx, shown_ids);

  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  await db.logChat({ kind: "agent", user_query: lastUser, ai_response: result.answer, item_ids: result.items.map((i) => i.id), engine: result.engine });
  return json(result);
}
