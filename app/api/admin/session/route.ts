import { z } from "zod";
import { fail, isAdmin, json, parseBody, rateLimit } from "@/lib/api";
import { SESSION_COOKIE, SESSION_TTL_S, adminPassword, checkPassword, cookieOptions, createSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** GET — is the current browser signed in? */
export function GET(req: Request) {
  return json({ admin: isAdmin(req), configured: !!adminPassword() });
}

/** POST { password } — sign in. 5 attempts per minute per IP. */
export async function POST(req: Request) {
  const limited = rateLimit(req, 5);
  if (limited) return limited;
  if (!adminPassword()) return fail(503, "Кабинет закрыт: на сервере не задан ADMIN_PASSWORD");
  const body = await parseBody(req, z.object({ password: z.string().min(1).max(200) }));
  if ("error" in body) return body.error;
  if (!checkPassword(body.data.password)) return fail(401, "Неверный пароль");
  const res = json({ admin: true });
  res.cookies.set(SESSION_COOKIE, createSession(), cookieOptions(SESSION_TTL_S));
  return res;
}

/** DELETE — sign out. */
export function DELETE() {
  const res = json({ admin: false });
  res.cookies.set(SESSION_COOKIE, "", cookieOptions(0));
  return res;
}
