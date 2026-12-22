import "server-only";
import type { Store } from "./types";

/**
 * Supabase (PostgREST) store over plain fetch — no SDK needed.
 * Uses the service-role key, so it must only ever run on the server.
 */
const URL_ = process.env.SUPABASE_URL?.replace(/\/$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const hasSupabase = () => Boolean(URL_ && KEY);

async function call(path: string, init: RequestInit = {}) {
  const res = await fetch(`${URL_}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: KEY!,
      // Legacy service_role JWT also goes in Authorization; new sb_secret_… keys only need apikey.
      ...(KEY!.startsWith("eyJ") ? { Authorization: `Bearer ${KEY}` } : {}),
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...init.headers,
    },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.status === 204 ? null : res.json();
}

const eq = (id: string) => `id=eq.${encodeURIComponent(id)}`;

export const supabaseStore: Store = {
  kind: "supabase",
  all: (table) => call(`${table}?select=*&order=created_at.desc&limit=5000`),
  insert: async (table, row) => (await call(table, { method: "POST", body: JSON.stringify(row) }))[0],
  insertMany: async (table, rows) => { await call(table, { method: "POST", body: JSON.stringify(rows), headers: { Prefer: "return=minimal" } }); },
  update: async (table, id, patch) => (await call(`${table}?${eq(id)}`, { method: "PATCH", body: JSON.stringify(patch) }))[0] ?? null,
  remove: async (table, id) => ((await call(`${table}?${eq(id)}`, { method: "DELETE" })) as unknown[]).length > 0,
};
