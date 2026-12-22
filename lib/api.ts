import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { SESSION_COOKIE, readCookie, verifySession } from "./auth";

export const json = (data: unknown, init?: number | ResponseInit) =>
  NextResponse.json(data, typeof init === "number" ? { status: init } : init);

export const fail = (status: number, error: string, details?: unknown) => json({ error, details }, status);

export async function parseBody<S extends z.ZodTypeAny>(req: Request, schema: S): Promise<{ data: z.output<S> } | { error: Response }> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { error: fail(400, "Invalid JSON body") };
  }
  const r = schema.safeParse(body);
  if (!r.success) return { error: fail(422, "Validation failed", r.error.flatten()) };
  return { data: r.data };
}

/** True when the request carries a valid admin session cookie (see lib/auth.ts). */
export function isAdmin(req: Request) {
  return verifySession(readCookie(req, SESSION_COOKIE));
}

// Simple in-memory token bucket per IP for AI endpoints.
const buckets = new Map<string, { tokens: number; ts: number }>();
export function rateLimit(req: Request, perMinute = 20): Response | null {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  const key = `${ip}:${new URL(req.url).pathname}`; // separate budget per endpoint
  const b = buckets.get(key) ?? { tokens: perMinute, ts: now };
  b.tokens = Math.min(perMinute, b.tokens + ((now - b.ts) / 60000) * perMinute);
  b.ts = now;
  if (b.tokens < 1) return fail(429, "Слишком много запросов, попробуйте через минуту");
  b.tokens -= 1;
  buckets.set(key, b);
  return null;
}
