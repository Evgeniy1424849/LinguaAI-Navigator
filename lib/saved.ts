"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Item } from "./types";

/**
 * Per-browser saved id lists (favorites, comparison) in localStorage.
 * All components subscribed to the same key update together, including across tabs.
 */
const EVENT = "lingua:saved";
const cache = new Map<string, string[]>();

function read(key: string): string[] {
  if (cache.has(key)) return cache.get(key)!;
  let ids: string[] = [];
  try { ids = JSON.parse(localStorage.getItem(key) || "[]"); } catch { /* private mode / blocked storage */ }
  cache.set(key, Array.isArray(ids) ? ids : []);
  return cache.get(key)!;
}

function write(key: string, ids: string[]) {
  cache.set(key, ids);
  try { localStorage.setItem(key, JSON.stringify(ids)); } catch { /* keep in memory only */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

const EMPTY: string[] = [];

export function useSavedIds(key: string, max = Infinity) {
  const subscribe = useCallback((cb: () => void) => {
    const onLocal = (e: Event) => (e as CustomEvent).detail === key && cb();
    const onStorage = (e: StorageEvent) => { if (e.key === key) { cache.delete(key); cb(); } };
    window.addEventListener(EVENT, onLocal);
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener(EVENT, onLocal); window.removeEventListener("storage", onStorage); };
  }, [key]);
  const ids = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);

  const has = useCallback((id: string) => ids.includes(id), [ids]);
  /** Returns false when the list is full and the id couldn't be added. */
  const toggle = useCallback((id: string) => {
    const cur = read(key);
    if (cur.includes(id)) { write(key, cur.filter((x) => x !== id)); return true; }
    if (cur.length >= max) return false;
    write(key, [...cur, id]);
    return true;
  }, [key, max]);
  const remove = useCallback((id: string) => write(key, read(key).filter((x) => x !== id)), [key]);
  const clear = useCallback(() => write(key, []), [key]);
  return { ids, has, toggle, remove, clear };
}

export const COMPARE_MAX = 3;
export const useFavorites = () => useSavedIds("lingua:favorites");
export const useCompare = () => useSavedIds("lingua:compare", COMPARE_MAX);

/** Adds ids to a saved list outside React (used by the AI agent). Replaces the list when `replace` is set. */
export function addSaved(key: "lingua:favorites" | "lingua:compare", ids: string[], replace = false) {
  const max = key === "lingua:compare" ? COMPARE_MAX : Infinity;
  const base = replace ? [] : read(key);
  write(key, [...new Set([...base, ...ids])].slice(-max));
}
export const openCompare = () => window.dispatchEvent(new Event("lingua:open-compare"));

/** Opens the favorites panel from anywhere (header button). */
export const openFavorites = () => window.dispatchEvent(new Event("lingua:open-favorites"));

/** Full catalog for panels that only know ids. One request per page load. */
let catalogPromise: Promise<Item[]> | null = null;
export function useCatalog(enabled: boolean, initial?: Item[]) {
  const [items, setItems] = useState<Item[] | null>(initial ?? null);
  useEffect(() => {
    if (!enabled || items) return;
    catalogPromise ??= fetch("/api/items").then((r) => r.json()).then((d) => d.items as Item[]).catch(() => { catalogPromise = null; return []; });
    catalogPromise.then(setItems);
  }, [enabled, items]);
  return items;
}
