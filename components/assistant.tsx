"use client";
import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { Markdown } from "./markdown";
import { Flag } from "./flag";
import { LANGUAGE_META, type Item } from "@/lib/types";
import { cn, formatKZT } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; items?: Item[] };

const STARTERS = [
  "Знаю английский на B1, но боюсь говорить на совещаниях. Что выбрать?",
  "Что лучше для DELE: школа или репетитор?",
  "Нужен французский для переезда в Канаду",
];

export function Assistant({ onOpen }: { onOpen: (i: Item) => void }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Привет! Я **LinguaAI Navigator** 👋\n\nРасскажите, какой язык, уровень и цель — и я подберу курсы или репетиторов из каталога с аргументами." },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [messages, loading]);

  async function send(text = input) {
    const content = text.trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next); setInput(""); setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(1).slice(-12).map(({ role, content }) => ({ role, content })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка");
      setMessages((m) => [...m, { role: "assistant", content: data.answer, items: data.items }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: `⚠️ ${(e as Error).message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} aria-label="ИИ-помощник"
        className={cn("fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-2xl text-white shadow-2xl shadow-primary/40 transition hover:scale-105",
          "bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--accent)))]")}>
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-background bg-emerald-500" />}
      </button>

      {open && (
        <div className="fixed inset-x-0 bottom-0 z-50 flex h-[85vh] flex-col overflow-hidden rounded-t-3xl border bg-card shadow-2xl animate-fade-up sm:inset-x-auto sm:bottom-24 sm:right-5 sm:h-[620px] sm:w-[400px] sm:rounded-3xl">
          <div className="flex items-center gap-3 border-b bg-[linear-gradient(135deg,hsl(var(--primary)/.12),hsl(var(--accent)/.08))] p-4">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--accent)))] text-white"><Bot className="h-5 w-5" /></span>
            <div className="flex-1">
              <div className="font-semibold">ИИ-консультант</div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Анализирует весь каталог</div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted sm:hidden"><X className="h-5 w-5" /></button>
          </div>

          <div ref={listRef} className="scrollbar-thin flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  m.role === "user" ? "rounded-br-md bg-foreground text-background" : "rounded-bl-md border bg-muted/50")}>
                  {m.role === "user" ? m.content : <Markdown text={m.content} />}
                  {m.items && m.items.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {m.items.map((it) => (
                        <button key={it.id} onClick={() => onOpen(it)} className="flex w-full items-center gap-3 rounded-xl border bg-card p-2.5 text-left transition hover:border-primary/50 hover:shadow">
                          <Flag lang={it.language} className="text-xl" />
                          <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{it.title}</span><span className="text-[11px] text-muted-foreground">{formatKZT(it.price)} · ★ {it.rating}</span></span>
                          <span className="text-xs font-medium text-primary">Открыть →</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Анализирую каталог…</div>}
            {messages.length === 1 && (
              <div className="space-y-2 pt-2">
                {STARTERS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="flex w-full items-start gap-2 rounded-xl border border-dashed p-3 text-left text-xs text-muted-foreground transition hover:border-primary/50 hover:text-foreground">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />{s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Задайте вопрос…" maxLength={2000}
              className="h-11 flex-1 rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" />
            <button disabled={loading || !input.trim()} className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground transition disabled:opacity-50" aria-label="Отправить">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
