import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";

// Admin session: password checked on the server, then an httpOnly cookie "<expiry>.<hmac>".
// Changing ADMIN_PASSWORD (or ADMIN_SESSION_SECRET) signs everyone out.

export const SESSION_COOKIE = "lingua_admin";
export const SESSION_TTL_S = 7 * 24 * 3600;
const PROD = process.env.NODE_ENV === "production";

/** Password from env. In production there is no default: without ADMIN_PASSWORD the cabinet is closed. */
export function adminPassword(): string | null {
  const p = process.env.ADMIN_PASSWORD || process.env.ADMIN_TOKEN; // ADMIN_TOKEN = old name
  if (p) return p;
  return PROD ? null : "admin";
}

const secret = () => process.env.ADMIN_SESSION_SECRET || createHash("sha256").update(`lingua-session:${adminPassword() ?? ""}`).digest("hex");
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = createHash("sha256").update(a).digest(), y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const p = adminPassword();
  return !!p && safeEqual(input, p);
}

export function createSession() {
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_TTL_S);
  return `${exp}.${sign(exp)}`;
}

export function verifySession(value: string | undefined | null) {
  if (!value || !adminPassword()) return false;
  const [exp, mac] = value.split(".");
  if (!exp || !mac || !/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(mac, sign(exp));
}

export function readCookie(req: Request, name: string) {
  const raw = req.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true, secure: PROD, sameSite: "strict" as const, path: "/", maxAge,
});
