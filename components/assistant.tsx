"use client";
import { ExampleBadge } from "@/components/example-badge";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, CheckCircle2, FileText, GitCompareArrows, Headset, LifeBuoy, Loader2, MessageCircle, MousePointerClick, Search, Send, Sparkles, UserRound, X } from "lucide-react";
import type { AgentAction, AgentResult, StepIcon } from "@/lib/agent";
import { addSaved, openCompare } from "@/lib/saved";
import { Markdown } from "./markdown";
import { Flag } from "./flag";
import { ContactForm } from "./contact-form";
import { type Item } from "@/lib/types";
import { SITE, supportChannels } from "@/lib/site";
import { cn, formatKZT } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; items?: Item[]; handoff?: boolean; steps?: AgentResult["steps"]; lead?: AgentResult["lead"] };

const STEP_ICON: Record<StepIcon, React.ElementType> = { search: Search, details: FileText, compare: GitCompareArrows, ui: MousePointerClick, help: LifeBuoy, enroll: CheckCircle2, ticket: Headset };
type Tab = "pick" | "support";

const STARTERS: Record<Tab, string[]> = {
  pick: [
    "Подбери корейский с нуля, до 7000 ₸ за урок",
    "Английский B1, боюсь говорить на созвонах в IT — что выбрать?",
    "Сравни лучшие варианты испанского",
    "Запиши меня на пробный урок немецкого",
  ],
  support: ["Сервис платный?", "Как записаться на занятие?", "Мне не перезвонили после заявки", "Как оплатить и вернуть деньги?", "Как разместить свою школу?"],
};

const GREETING: Record<Tab, string> = {
  pick: "Привет! Я **ИИ-агент LinguaAI** 🤖\n\nНе просто отвечаю, а делаю: ищу по каталогу, фильтрую страницу, сравниваю варианты, сохраняю в избранное и **записываю вас на занятие**. Расскажите, что ищете.",
  support: "Здравствуйте! Я ИИ-ассистент **поддержки** 🛟\n\nОтвечу на вопросы о записи, оплате, данных и работе сервиса. Если не справлюсь — подключу оператора.",
};

const ENDPOINT: Record<Tab, string> = { pick: "/api/agent", support: "/api/support/chat" };

/** Floating widget with two modes: the AI agent (acts on the catalog and the page) and the AI help desk with hand-off to a human. */
export function Assistant({ onOpen }: { onOpen: (i: Item) => void }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("pick");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState(false);
  const [threads, setThreads] = useState<Record<Tab, Msg[]>>({
    pick: [{ role: "assistant", content: GREETING.pick }],
    support: [{ role: "assistant", content: GREETING.support }],
  });
  const messages = threads[tab];
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => { setOpen(true); setTab("support"); };
    window.addEventListener("lingua:open-support", on);
    return () => window.removeEventListener("lingua:open-support", on);
  }, []);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [messages, loading, ticket]);

  async function send(text = input) {
    const content = text.trim();
    if (!content || loading) return;
    const t = tab;
    const next = [...threads[t], { role: "user" as const, content }];
    setThreads((th) => ({ ...th, [t]: next })); setInput(""); setLoading(true); setTicket(false);
    try {
      const res = await fetch(ENDPOINT[t], {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.slice(1).slice(-12).map(({ role, content }) => ({ role, content })),
          shown_ids: [...threads[t]].reverse().find((m) => m.items?.length)?.items?.map((i) => i.id).slice(0, 6) ?? [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка");
      setThreads((th) => ({ ...th, [t]: [...th[t], { role: "assistant", content: data.answer, items: data.items, handoff: data.handoff, steps: data.steps, lead: data.lead }] }));
      if (t === "pick") runActions(data.actions ?? [], data.items ?? []);
    } catch (e) {
      setThreads((th) => ({ ...th, [t]: [...th[t], { role: "assistant", content: `⚠️ ${(e as Error).message}`, handoff: t === "support" }] }));
    } finally {
      setLoading(false);
    }
  }

  // Carry out what the agent decided to do on the page.
  function runActions(actions: AgentAction[], items: Item[]) {
    for (const a of actions) {
      if (a.type === "filter_language") window.dispatchEvent(new CustomEvent("lingua:set-lang", { detail: a.language }));
      if (a.type === "favorite") addSaved("lingua:favorites", a.ids);
      if (a.type === "compare") { addSaved("lingua:compare", a.ids, true); setTimeout(openCompare, 600); }
      if (a.type === "open_item") { const it = items.find((i) => i.id === a.id); if (it) setTimeout(() => onOpen(it), 600); }
    }
  }

  const lastQuestion = [...threads.support].reverse().find((m) => m.role === "user")?.content ?? "";
  const channels = supportChannels();

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} aria-label={open ? "Закрыть помощника" : "ИИ-агент и поддержка"} aria-expanded={open}
        className={cn("fab-safe group fixed right-5 z-50 grid h-14 w-14 place-items-center rounded-2xl text-white shadow-2xl shadow-primary/40 transition hover:scale-105",
          "bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--accent)))]")}>
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-background bg-emerald-500" />}
        {!open && (
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-xl border bg-card px-3 py-1.5 text-xs font-medium text-foreground opacity-0 shadow-lg transition group-hover:opacity-100 sm:block">
            ИИ-агент и поддержка 24/7
          </span>
        )}
      </button>

      {open && (
        <div role="dialog" aria-label="ИИ-помощник" className="fixed inset-x-0 bottom-0 z-50 flex h-[88vh] flex-col overflow-hidden rounded-t-3xl border bg-card shadow-2xl animate-fade-up sm:inset-x-auto sm:bottom-24 sm:right-5 sm:h-[640px] sm:w-[410px] sm:rounded-3xl">
          <div className="border-b bg-[linear-gradient(135deg,hsl(var(--primary)/.12),hsl(var(--accent)/.08))] p-4 pb-3">
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--accent)))] text-white">
                {tab === "pick" ? <Bot className="h-5 w-5" /> : <Headset className="h-5 w-5" />}
              </span>
              <div className="flex-1">
                <div className="font-semibold">{tab === "pick" ? "ИИ-агент" : "Поддержка"}</div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {tab === "pick" ? "Ищет, сравнивает и записывает за вас" : "ИИ отвечает сразу · оператор " + SITE.hours.split(",")[0]}
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Закрыть" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted sm:hidden"><X className="h-5 w-5" /></button>
            </div>
            <div role="tablist" className="grid grid-cols-2 rounded-xl bg-background/60 p-1 text-xs font-semibold">
              {([["pick", "🤖 ИИ-агент"], ["support", "🛟 Поддержка"]] as const).map(([id, label]) => (
                <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setTicket(false); }}
                  className={cn("rounded-lg py-2 transition", tab === id ? "bg-foreground text-background shadow" : "text-muted-foreground hover:text-foreground")}>{label}</button>
              ))}
            </div>
          </div>

          <div ref={listRef} className="scrollbar-thin flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  m.role === "user" ? "rounded-br-md bg-foreground text-background" : "rounded-bl-md border bg-muted/50")}>
                  {m.steps && m.steps.length > 0 && (
                    <ul className="mb-2.5 space-y-1 border-b border-dashed pb-2.5" aria-label="Действия агента">
                      {m.steps.map((st, k) => {
                        const Icon = STEP_ICON[st.icon];
                        return <li key={k} className="flex items-start gap-1.5 text-[11px] text-muted-foreground"><Icon className="mt-px h-3.5 w-3.5 shrink-0 text-primary" />{st.label}</li>;
                      })}
                    </ul>
                  )}
                  {m.role === "user" ? m.content : <Markdown text={m.content} />}
                  {m.lead && (
                    <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                      <span className="min-w-0"><span className="block font-semibold">{m.lead.kind === "enroll" ? "Заявка отправлена" : "Обращение создано"}</span><span className="block truncate text-muted-foreground">{m.lead.title} · {m.lead.contact}</span></span>
                    </div>
                  )}
                  {m.items && m.items.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {m.items.map((it) => (
                        <button key={it.id} onClick={() => onOpen(it)} className="flex w-full items-center gap-3 rounded-xl border bg-card p-2.5 text-left transition hover:border-primary/50 hover:shadow">
                          <Flag lang={it.language} className="text-xl" />
                          <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{it.title}</span><span className="text-[11px] text-muted-foreground">{formatKZT(it.price)} · ★ {it.rating}</span></span>
                          <ExampleBadge item={it} />
                          <span className="text-xs font-medium text-primary">Открыть →</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {m.handoff && !ticket && i === messages.length - 1 && (
                    <button onClick={() => setTicket(true)} className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-foreground px-3 py-2 text-xs font-semibold text-background">
                      <UserRound className="h-3.5 w-3.5" /> Позвать оператора
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{tab === "pick" ? "Агент работает: ищу, сравниваю…" : "Ищу ответ…"}</div>}

            {ticket && tab === "support" && (
              <div className="rounded-2xl border bg-background p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-sm font-semibold">Сообщение оператору</div>
                  <button onClick={() => setTicket(false)} aria-label="Отмена" className="rounded-lg p-1 text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>
                </div>
                <ContactForm kind="support" compact initialMessage={lastQuestion}
                  onDone={() => { setTicket(false); setThreads((th) => ({ ...th, support: [...th.support, { role: "assistant", content: `Передал ваше обращение оператору ✅ Ответим по указанному контакту — ${SITE.responseTime}.` }] })); }} />
              </div>
            )}

            {messages.length === 1 && !ticket && (
              <div className="space-y-2 pt-1">
                {tab === "support" && <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Частые вопросы</div>}
                <div className={cn(tab === "support" ? "flex flex-wrap gap-1.5" : "space-y-2")}>
                  {STARTERS[tab].map((s) => (
                    <button key={s} onClick={() => send(s)}
                      className={cn("text-left text-xs text-muted-foreground transition hover:border-primary/50 hover:text-foreground",
                        tab === "support" ? "rounded-full border px-3 py-1.5" : "flex w-full items-start gap-2 rounded-xl border border-dashed p-3")}>
                      {tab === "pick" && <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />}{s}
                    </button>
                  ))}
                </div>
                {tab === "support" && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-dashed p-3 text-xs text-muted-foreground">
                    <button onClick={() => setTicket(true)} className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary"><UserRound className="h-3.5 w-3.5" /> Сразу написать оператору</button>
                    {channels.length > 0 && (
                      <div className="flex flex-wrap gap-x-3 gap-y-1">
                        {channels.map((c) => <a key={c.id} href={c.href} target="_blank" rel="noreferrer" className="hover:text-primary">{c.label}: {c.value}</a>)}
                      </div>
                    )}
                    <Link href="/support" className="inline-flex items-center gap-1.5 hover:text-primary"><LifeBuoy className="h-3.5 w-3.5" /> Центр помощи</Link>
                  </div>
                )}
              </div>
            )}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={2000} aria-label="Сообщение"
              placeholder={tab === "pick" ? "Что найти, сравнить или кого записать?" : "Задайте вопрос поддержке…"}
              className="h-11 flex-1 rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" />
            <button disabled={loading || !input.trim()} className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground transition disabled:opacity-50" aria-label="Отправить сообщение">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
