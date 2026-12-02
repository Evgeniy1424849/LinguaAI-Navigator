/** Minimal table-level storage contract. Implemented by the JSON file store and the Supabase REST store. */
export type Table = "items" | "ai_chats" | "leads";
type Row = { id: string; created_at: string };

export interface Store {
  readonly kind: "json" | "supabase";
  all<T extends Row>(table: Table): Promise<T[]>; // newest first
  insert<T extends Row>(table: Table, row: T): Promise<T>;
  insertMany<T extends Row>(table: Table, rows: T[]): Promise<void>;
  update<T extends Row>(table: Table, id: string, patch: Partial<T>): Promise<T | null>;
  remove(table: Table, id: string): Promise<boolean>;
}
