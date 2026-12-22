import "server-only";
import { randomUUID } from "crypto";
import { buildSeed } from "./seed";
import { applyFilters } from "./filters";
import { uniqueSlug } from "./slug";
import { jsonStore } from "./store/json";
import { hasSupabase, supabaseStore } from "./store/supabase";
import { LANGUAGES, type AiChatLog, type Item, type ItemFilters, type Lead } from "./types";

/**
 * Repository layer. Uses Supabase when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set,
 * otherwise a local JSON file. Routes never talk to storage directly.
 */
const store = hasSupabase() ? supabaseStore : jsonStore;
export const storageKind = store.kind;

let seeded: Promise<void> | null = null;
/**
 * Seeds the demo catalog on first use. Also tops up languages added later to lib/languages.ts:
 * demo entries are inserted only for languages that have no items yet, so deleted items never come back.
 */
function ensureSeed() {
  seeded ??= (async () => {
    const existing = await store.all<Item>("items");
    const haveLang = new Set(existing.map((i) => i.language));
    const haveId = new Set(existing.map((i) => i.id));
    const missing = buildSeed().filter((i) => !haveLang.has(i.language) && !haveId.has(i.id));
    if (missing.length) await store.insertMany("items", missing);
  })().catch((e) => { seeded = null; throw e; });
  return seeded;
}

async function items(): Promise<Item[]> {
  await ensureSeed();
  return store.all<Item>("items");
}

type ItemInput = Omit<Item, "id" | "created_at" | "slug"> & { slug?: string };

export const db = {
  async listItems(filters: ItemFilters = {}) {
    return applyFilters(await items(), filters);
  },
  async getItem(id: string) {
    return (await items()).find((i) => i.id === id) ?? null;
  },
  async getItemBySlug(slug: string) {
    return (await items()).find((i) => i.slug === slug) ?? null;
  },
  async createItem(data: ItemInput) {
    const taken = new Set((await items()).map((i) => i.slug));
    const item: Item = { ...data, slug: uniqueSlug(data.slug || data.title, taken), id: randomUUID(), created_at: new Date().toISOString() };
    return store.insert("items", item);
  },
  async updateItem(id: string, patch: Partial<ItemInput>) {
    if (patch.slug !== undefined) {
      const taken = new Set((await items()).filter((i) => i.id !== id).map((i) => i.slug));
      patch = { ...patch, slug: uniqueSlug(patch.slug || patch.title || "item", taken) };
    }
    return store.update<Item>("items", id, patch);
  },
  deleteItem: (id: string) => store.remove("items", id),

  async logChat(entry: Omit<AiChatLog, "id" | "created_at">) {
    try {
      await store.insert("ai_chats", { ...entry, id: randomUUID(), created_at: new Date().toISOString() });
    } catch (e) {
      console.warn("[db] chat log failed:", (e as Error).message); // logging must never break a reply
    }
  },
  listChats: async (limit = 50) => (await store.all<AiChatLog>("ai_chats")).slice(0, limit),

  createLead: (data: Omit<Lead, "id" | "created_at" | "status">) =>
    // support/partner requests have no course: store NULL so the uuid FK in Postgres accepts it
    store.insert<Lead>("leads", { ...data, item_id: data.item_id || (null as unknown as string), status: "new", id: randomUUID(), created_at: new Date().toISOString() }),
  listLeads: () => store.all<Lead>("leads"),
  updateLead: (id: string, patch: Partial<Pick<Lead, "status">>) => store.update<Lead>("leads", id, patch),

  async stats() {
    const [all, chats, leads] = await Promise.all([items(), store.all<AiChatLog>("ai_chats"), store.all<Lead>("leads")]);
    const byLang: Record<string, number> = Object.fromEntries(LANGUAGES.map((l) => [l, 0]));
    all.forEach((i) => (byLang[i.language] = (byLang[i.language] ?? 0) + 1));
    return {
      items: all.length,
      chats: chats.length,
      leads: leads.length,
      newLeads: leads.filter((l) => l.status === "new").length,
      byLang,
      avgRating: Math.round((all.reduce((s, i) => s + Number(i.rating), 0) / (all.length || 1)) * 100) / 100,
      reviews: all.reduce((s, i) => s + i.reviews_count, 0),
      storage: store.kind,
      // On serverless hosts (Vercel) the JSON file lives in memory only and is lost on cold starts.
      persistent: store.kind === "supabase" || !process.env.VERCEL,
    };
  },
};
