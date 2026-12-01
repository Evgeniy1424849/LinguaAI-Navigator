import type { Item, ItemFilters } from "./types";

export function applyFilters(items: Item[], f: ItemFilters): Item[] {
  const q = f.q?.trim().toLowerCase();
  const out = items.filter(
    (i) =>
      (!f.language || i.language === f.language) &&
      (!f.category || i.category === f.category) &&
      (!f.level || i.level === f.level || i.level === "All") &&
      (!f.goal || i.goals.includes(f.goal)) &&
      (!f.maxPrice || i.price <= f.maxPrice) &&
      (!q || [i.title, i.description, ...i.tags].join(" ").toLowerCase().includes(q)),
  );
  const sorters: Record<NonNullable<ItemFilters["sort"]>, (a: Item, b: Item) => number> = {
    rating: (a, b) => b.rating - a.rating || b.reviews_count - a.reviews_count,
    price_asc: (a, b) => a.price - b.price,
    price_desc: (a, b) => b.price - a.price,
    new: (a, b) => b.created_at.localeCompare(a.created_at),
  };
  return out.sort(sorters[f.sort ?? "rating"]);
}
