import { db } from "@/lib/db";
import { fail, isAdmin, json } from "@/lib/api";
import { hasOpenAI } from "@/lib/openai";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!isAdmin(req)) return fail(401, "Unauthorized");
  return json({ ...(await db.stats()), aiEngine: hasOpenAI() ? "openai" : "local" });
}
