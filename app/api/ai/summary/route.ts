import { z } from "zod";
import { fail, isAdmin, json, parseBody } from "@/lib/api";
import { localSummary } from "@/lib/navigator";
import { chatJSON, hasOpenAI } from "@/lib/openai";

export const dynamic = "force-dynamic";
const schema = z.object({ title: z.string().max(200), description: z.string().min(10).max(4000), tags: z.array(z.string()).default([]) });

/** POST /api/ai/summary → { pros, cons }  — generates the "Плюсы / Минусы" block for a card */
export async function POST(req: Request) {
  if (!isAdmin(req)) return fail(401, "Unauthorized");
  const body = await parseBody(req, schema);
  if ("error" in body) return body.error;
  const { title, description, tags } = body.data;
  if (hasOpenAI()) {
    try {
      const out = await chatJSON<{ pros: string; cons: string }>([
        { role: "system", content: 'Ты аналитик языковых курсов. По описанию составь честную выжимку на русском. JSON: {"pros": "до 120 символов", "cons": "до 90 символов"}' },
        { role: "user", content: `${title}\n${description}\nТеги: ${tags.join(", ")}` },
      ]);
      return json({ ...out, engine: "openai" });
    } catch (e) {
      console.warn("[ai/summary]", (e as Error).message);
    }
  }
  return json({ ...localSummary(description, tags), engine: "local" });
}
