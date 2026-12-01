import { json } from "@/lib/api";
import { hasOpenAI } from "@/lib/openai";
export const dynamic = "force-dynamic";
export function GET() {
  return json({ ok: true, ai: hasOpenAI() ? "openai" : "local", time: new Date().toISOString() });
}
