import { json } from "@/lib/api";
import { hasOpenAI } from "@/lib/openai";
import { storageKind } from "@/lib/db";
import { adminPassword } from "@/lib/auth";
export const dynamic = "force-dynamic";

/** GET /api/health — quick post-deploy check (no secrets in the response). */
export function GET() {
  return json({
    ok: true,
    ai: hasOpenAI() ? "openai" : "local",
    storage: storageKind,
    persistent: storageKind === "supabase" || !process.env.VERCEL,
    admin: adminPassword() ? "configured" : "closed",
    site_url: process.env.NEXT_PUBLIC_SITE_URL || null,
    time: new Date().toISOString(),
  });
}
