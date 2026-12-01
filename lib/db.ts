import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { buildSeed } from "./seed";
import { applyFilters } from "./filters";
import type { AiChatLog, Item, ItemFilters } from "./types";

/**
 * Tiny repository layer over a JSON file (data/db.json).
 * Swap this module for a Supabase client (see supabase/schema.sql) without touching routes.
 */
interface DbShape {
  items: Item[];
  ai_chats: AiChatLog[];
}

const DB_PATH = path.join(process.cwd(), "data", "db.json");
let cache: DbShape | null = null;
let writeChain: Promise<void> = Promise.resolve();

async function load(): Promise<DbShape> {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(DB_PATH, "utf8")) as DbShape;
  } catch {
    cache = { items: buildSeed(), ai_chats: [] };
    await persist();
  }
  return cache;
}

function persist(): Promise<void> {
  const snapshot = JSON.stringify(cache, null, 2);
  writeChain = writeChain
    .then(async () => {
      await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
      const tmp = DB_PATH + ".tmp";
      await fs.writeFile(tmp, snapshot);
      await fs.rename(tmp, DB_PATH);
    })
    .catch((e) => console.warn("[db] persist failed, running in-memory:", e?.message));
  return writeChain;
}

export const db = {
  async listItems(filters: ItemFilters = {}) {
    return applyFilters((await load()).items, filters);
  },
  async getItem(id: string) {
    return (await load()).items.find((i) => i.id === id) ?? null;
  },
  async createItem(data: Omit<Item, "id" | "created_at">) {
    const d = await load();
    const item: Item = { ...data, id: randomUUID(), created_at: new Date().toISOString() };
    d.items.unshift(item);
    await persist();
    return item;
  },
  async updateItem(id: string, patch: Partial<Omit<Item, "id" | "created_at">>) {
    const d = await load();
    const idx = d.items.findIndex((i) => i.id === id);
    if (idx < 0) return null;
    d.items[idx] = { ...d.items[idx], ...patch };
    await persist();
    return d.items[idx];
  },
  async deleteItem(id: string) {
    const d = await load();
    const before = d.items.length;
    d.items = d.items.filter((i) => i.id !== id);
    await persist();
    return d.items.length < before;
  },
  async logChat(entry: Omit<AiChatLog, "id" | "created_at">) {
    const d = await load();
    d.ai_chats.unshift({ ...entry, id: randomUUID(), created_at: new Date().toISOString() });
    d.ai_chats = d.ai_chats.slice(0, 500);
    await persist();
  },
  async listChats(limit = 50) {
    return (await load()).ai_chats.slice(0, limit);
  },
  async stats() {
    const d = await load();
    const byLang = { en: 0, es: 0, fr: 0 } as Record<string, number>;
    d.items.forEach((i) => byLang[i.language]++);
    const avgRating = d.items.reduce((s, i) => s + i.rating, 0) / (d.items.length || 1);
    return {
      items: d.items.length,
      chats: d.ai_chats.length,
      byLang,
      avgRating: Math.round(avgRating * 100) / 100,
      reviews: d.items.reduce((s, i) => s + i.reviews_count, 0),
    };
  },
};
