"use client";
import { useRouter } from "next/navigation";
import { ItemCard } from "./item-card";
import type { Item } from "@/lib/types";

/** Card grid for server-rendered pages: "Подробнее" opens the item's own page. */
export function ItemGrid({ items }: { items: Item[] }) {
  const router = useRouter();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => <ItemCard key={item.id} item={item} onOpen={(i) => router.push(`/catalog/${i.slug}`)} />)}
    </div>
  );
}
