import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { Store, Table } from "./types";

/** JSON file store (data/db.json) for local dev and MVP. Writes are serialized and atomic (tmp + rename). */
const DB_PATH = path.join(process.cwd(), "data", "db.json");
type Shape = Record<Table, any[]>;
let cache: Shape | null = null;
let chain: Promise<void> = Promise.resolve();

async function load(): Promise<Shape> {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(DB_PATH, "utf8"));
  } catch {
    cache = { items: [], ai_chats: [], leads: [] };
  }
  cache!.items ??= []; cache!.ai_chats ??= []; cache!.leads ??= [];
  return cache!;
}

function persist() {
  const snapshot = JSON.stringify(cache, null, 2);
  chain = chain
    .then(async () => {
      await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
      await fs.writeFile(DB_PATH + ".tmp", snapshot);
      await fs.rename(DB_PATH + ".tmp", DB_PATH);
    })
    .catch((e) => console.warn("[db] persist failed, running in-memory:", e?.message));
  return chain;
}

export const jsonStore: Store = {
  kind: "json",
  async all(table) {
    return [...(await load())[table]];
  },
  async insert(table, row) {
    (await load())[table].unshift(row);
    if (table === "ai_chats") cache!.ai_chats = cache!.ai_chats.slice(0, 1000);
    await persist();
    return row;
  },
  async insertMany(table, rows) {
    (await load())[table].push(...rows);
    await persist();
  },
  async update(table, id, patch) {
    const rows = (await load())[table];
    const i = rows.findIndex((r) => r.id === id);
    if (i < 0) return null;
    rows[i] = { ...rows[i], ...patch };
    await persist();
    return rows[i];
  },
  async remove(table, id) {
    const d = await load();
    const before = d[table].length;
    d[table] = d[table].filter((r) => r.id !== id);
    await persist();
    return d[table].length < before;
  },
};
