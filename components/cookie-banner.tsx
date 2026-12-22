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
  // Lets the floating chat button step aside on phones (see .fab-safe in globals.css).
  useEffect(() => {
    if (show) document.documentElement.dataset.cookie = "open";
    else delete document.documentElement.dataset.cookie;
  }, [show]);
  if (!show) return null;
  const accept = () => { try { localStorage.setItem(KEY, "1"); } catch {} setShow(false); };
  return (
    <div role="region" aria-label="Уведомление о cookie" className="fixed inset-x-0 bottom-0 z-40 flex animate-fade-up items-center gap-3 border-t bg-card/95 px-4 py-3 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:bottom-4 sm:left-4 sm:max-w-sm sm:flex-col sm:items-stretch sm:rounded-2xl sm:border sm:p-4">
      <div className="flex flex-1 gap-3 text-xs leading-relaxed text-muted-foreground">
        <Cookie className="hidden h-5 w-5 shrink-0 text-primary sm:block" />
        <p><span className="sm:hidden">Используем cookie для темы и избранного. </span><span className="hidden sm:inline">Мы используем cookie и хранилище браузера, чтобы запоминать тему, избранное и сравнение. Подробнее — в </span><Link href="/privacy" className="underline underline-offset-2 hover:text-foreground"><span className="sm:hidden">Подробнее</span><span className="hidden sm:inline">политике конфиденциальности</span></Link><span className="hidden sm:inline">.</span></p>
      </div>
      <button onClick={accept} className="h-10 shrink-0 rounded-xl bg-foreground px-5 text-xs font-semibold text-background sm:w-full">Понятно</button>
    </div>
  );
}
