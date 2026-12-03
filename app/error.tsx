"use client";
import Link from "next/link";
import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";

/** Route-level error boundary: friendly message instead of a blank screen. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div className="max-w-md">
        <span className="mb-5 inline-grid h-16 w-16 place-items-center rounded-2xl bg-amber-500/10 text-amber-500"><TriangleAlert className="h-8 w-8" /></span>
        <h1 className="font-display mb-3 text-2xl font-semibold">Что-то пошло не так</h1>
        <p className="mb-6 text-muted-foreground">Мы уже знаем об ошибке. Попробуйте обновить страницу — обычно это помогает.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="cta-gradient inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white"><RotateCcw className="h-4 w-4" /> Повторить</button>
          <Link href="/" className="inline-flex h-11 items-center rounded-xl border px-5 text-sm font-semibold">На главную</Link>
        </div>
      </div>
    </div>
  );
}
