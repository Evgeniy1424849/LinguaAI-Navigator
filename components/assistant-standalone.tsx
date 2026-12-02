"use client";
import { useRouter } from "next/navigation";
import { Assistant as Base } from "./assistant";

/** Chat widget for inner pages: recommended items open their own pages. */
export function Assistant() {
  const router = useRouter();
  return <Base onOpen={(i) => router.push(`/catalog/${i.slug}`)} />;
}
