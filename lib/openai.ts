import "server-only";
import type { Item } from "./types";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export const hasOpenAI = () => Boolean(process.env.OPENAI_API_KEY);

type Msg = { role: "system" | "user" | "assistant"; content: string };

/** Calls OpenAI Chat Completions in JSON mode. Throws on failure so callers can fall back to the local engine. */
export async function chatJSON<T>(messages: Msg[], timeoutMs = 20000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: MODEL, temperature: 0.3, response_format: { type: "json_object" }, messages }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    return JSON.parse(data.choices[0].message.content) as T;
  } finally {
    clearTimeout(timer);
  }
}

/** Compact catalog representation to keep prompts small. */
export function catalogContext(items: Item[]) {
  return items
    .map((i) =>
      [i.id, i.title, i.language, i.category, i.level, i.goals.join("/"), `${i.price}KZT/${i.price_unit}`, `★${i.rating}`, i.tags.join(", "), `+ ${i.ai_summary.pros}`, `- ${i.ai_summary.cons}`].join(" | "),
    )
    .join("\n");
}

export const NAVIGATOR_SYSTEM = `Ты — LinguaAI Navigator, дружелюбный эксперт по выбору курсов и репетиторов английского, испанского и французского.
Отвечай по-русски, кратко и аргументированно. Рекомендуй ТОЛЬКО элементы из каталога ниже, ссылаясь на их id.
Учитывай язык, уровень, цель, бюджет (цены в тенге) и формат. Если данных мало — дай лучший вариант и задай 1 уточняющий вопрос.`;
