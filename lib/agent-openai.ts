import "server-only";
import { AGENT_SYSTEM, AGENT_TOOLS, finish, newState, runTool, type AgentContext, type AgentMessage, type AgentResult, type AgentState } from "./agent";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const MAX_STEPS = 6;

type ToolCall = { id: string; type: "function"; function: { name: string; arguments: string } };
type ApiMsg =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };

/** Agent loop on OpenAI function calling. `st` is passed in so the caller can see side effects if this throws. */
export async function runOpenAIAgent(messages: AgentMessage[], ctx: AgentContext, shownIds: string[], st: AgentState = newState()): Promise<AgentResult> {
  const convo: ApiMsg[] = [
    { role: "system", content: `${AGENT_SYSTEM}\n\nКарточки, которые пользователь сейчас видит в чате (по порядку): ${shownIds.join(", ") || "нет"}.` },
    ...messages.slice(-12),
  ];

  for (let step = 0; step < MAX_STEPS; step++) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(25000),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: MODEL, temperature: 0.3, messages: convo, tools: AGENT_TOOLS, tool_choice: "auto", parallel_tool_calls: true }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const msg = (await res.json()).choices[0].message as { content: string | null; tool_calls?: ToolCall[] };

    if (!msg.tool_calls?.length) return finish(msg.content?.trim() || "Готово.", ctx, st, "openai");

    convo.push({ role: "assistant", content: msg.content, tool_calls: msg.tool_calls });
    for (const call of msg.tool_calls) {
      let args: Record<string, unknown> = {};
      try { args = JSON.parse(call.function.arguments || "{}"); } catch { /* model sent bad JSON: tool reports the error */ }
      const out = await runTool(call.function.name, args, ctx, st);
      convo.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(out).slice(0, 6000) });
    }
  }
  return finish("Я выполнил несколько действий — посмотрите результат ниже. Что сделать дальше?", ctx, st, "openai");
}
