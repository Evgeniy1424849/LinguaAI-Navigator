"use client";
import { useRouter } from "next/navigation";
import { Header } from "./header";
import { SavedLayer } from "./saved-layer";
import { LANGUAGE_SLUG, type Language } from "@/lib/types";

/** Header for inner pages: language buttons navigate to the language landing pages; favorites/compare open item pages. */
export function SiteHeader({ lang = null }: { lang?: Language | null }) {
  const router = useRouter();
  return (
    <>
      <Header lang={lang} setLang={(l) => router.push(l ? `/learn/${LANGUAGE_SLUG[l]}` : "/")} />
      <SavedLayer onOpen={(i) => router.push(`/catalog/${i.slug}`)} />
    </>
  );
}
