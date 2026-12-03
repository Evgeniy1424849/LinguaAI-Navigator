"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

const KEY = "lingua:cookies";

/** One-time notice about cookies/localStorage. Remembered in localStorage; never blocks the page. */
export function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { setShow(!localStorage.getItem(KEY)); } catch { /* storage blocked: don't nag */ }
  }, []);
  if (!show) return null;
  const accept = () => { try { localStorage.setItem(KEY, "1"); } catch {} setShow(false); };
  return (
    <div role="region" aria-label="Уведомление о cookie" className="fixed bottom-4 left-4 z-40 max-w-sm animate-fade-up rounded-2xl border bg-card/95 p-4 shadow-2xl backdrop-blur-xl max-sm:right-24">
      <div className="mb-3 flex gap-3 text-xs leading-relaxed text-muted-foreground">
        <Cookie className="h-5 w-5 shrink-0 text-primary" />
        <p>Мы используем cookie и хранилище браузера, чтобы запоминать тему, избранное и сравнение. Подробнее — в <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">политике конфиденциальности</Link>.</p>
      </div>
      <button onClick={accept} className="h-9 w-full rounded-xl bg-foreground text-xs font-semibold text-background">Понятно</button>
    </div>
  );
}
