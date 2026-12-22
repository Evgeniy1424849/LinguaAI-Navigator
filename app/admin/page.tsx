"use client";

import { ExampleBadge } from "@/components/example-badge";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, Bot, Database, Inbox, Phone, LogOut, MessageSquare, Pencil, Plus, Search, Sparkles, Star, Trash2, Loader2, Lock,
} from "lucide-react";
import { Logo } from "@/components/header";
import { Flag } from "@/components/flag";
import { ThemeToggle } from "@/components/theme";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import {
  CATEGORIES, CATEGORY_LABEL, GOALS, GOAL_LABEL, LANGUAGES, LANGUAGE_META, LEVELS,
  type AiChatLog, type Item, type Lead, type LeadStatus, type LeadKind, LEAD_STATUSES, LEAD_STATUS_LABEL, LEAD_KINDS, LEAD_KIND_LABEL,
} from "@/lib/types";
import { cn, formatKZT, formatNum } from "@/lib/utils";

type Stats = { items: number; chats: number; leads: number; newLeads: number; byLang: Record<string, number>; avgRating: number; reviews: number; aiEngine: string; storage: string; persistent?: boolean };
type Draft = Omit<Item, "id" | "created_at">;

const EMPTY: Draft = {
  slug: "", title: "", language: "en", category: "tutor", level: "B1-B2", goals: [], price: 5000, price_unit: "lesson",
  description: "", ai_summary: { pros: "", cons: "" }, tags: [], rating: 4.5, reviews_count: 0, link: "",
};

const field = "h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30";

export default function AdminPage() {
  const [session, setSession] = useState<"loading" | "in" | "out">("loading");
  const [tab, setTab] = useState<"items" | "leads" | "chats">("items");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [chats, setChats] = useState<AiChatLog[]>([]);
  const [q, setQ] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id?: string; draft: Draft } | null>(null);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    fetch("/api/admin/session").then((r) => r.json()).then((d) => setSession(d.admin ? "in" : "out")).catch(() => setSession("out"));
  }, []);

  async function login(password: string) {
    setAuthError("");
    const res = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) setSession("in"); else setAuthError(data.error || "Не удалось войти");
  }
  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" }).catch(() => {});
    setSession("out");
  }

  const api = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init.headers } });
      const data = await res.json();
      if (res.status === 401) { setSession("out"); setAuthError("Сессия истекла, войдите снова"); }
      if (!res.ok) throw new Error(data.error || "Ошибка");
      return data;
    },
    [],
  );

  const refresh = useCallback(async () => {
    if (session !== "in") return;
    const [s, i, c, l] = await Promise.all([api("/api/admin/stats"), api("/api/items?sort=new"), api("/api/admin/chats"), api("/api/admin/leads")]);
    setStats(s); setItems(i.items); setChats(c.chats); setLeads(l.leads);
  }, [api, session]);

  useEffect(() => { refresh().catch(() => {}); }, [refresh]);

  const visible = useMemo(() => items.filter((i) => i.title.toLowerCase().includes(q.toLowerCase())), [items, q]);

  if (session === "loading") return <div className="grid min-h-screen place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (session === "out") return <Login error={authError} onLogin={login} />;

  async function remove(id: string) {
    setConfirmId(null);
    await api(`/api/items/${id}`, { method: "DELETE" });
    refresh();
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-30 border-b bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden rounded-full border bg-card px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground sm:inline">Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="hidden h-9 items-center gap-1.5 rounded-xl border px-3 text-sm text-muted-foreground hover:text-foreground sm:inline-flex"><ArrowLeft className="h-4 w-4" />На сайт</Link>
            <ThemeToggle />
            <button onClick={logout} className="grid h-9 w-9 place-items-center rounded-xl border text-muted-foreground hover:text-foreground" aria-label="Выйти"><LogOut className="h-4 w-4" /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">Панель управления</h1>
            <p className="text-sm text-muted-foreground">Каталог, ИИ-выжимки и аналитика запросов к навигатору</p>
          </div>
          <Button variant="gradient" onClick={() => setEditing({ draft: { ...EMPTY } })}><Plus className="h-4 w-4" />Новая карточка</Button>
        </div>

        {/* KPI */}
        <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Kpi icon={Database} label="Карточек в каталоге" value={stats?.items ?? "—"}
            foot={stats ? `★ ${stats.avgRating} · ${formatNum(stats.reviews)} отзывов` : ""} />
          <Kpi icon={Inbox} label="Заявки" value={stats?.leads ?? "—"} foot={stats ? (stats.newLeads ? `${stats.newLeads} новых — ждут ответа` : "новых нет") : ""} highlight={!!stats?.newLeads} />
          <Kpi icon={MessageSquare} label="Запросов к ИИ" value={stats?.chats ?? "—"} foot="поиск, агент, поддержка" />
          {stats?.persistent === false && (
            <div role="alert" className="col-span-full rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
              ⚠️ База данных не подключена: на этом хостинге заявки и изменения пропадут при перезапуске сервера. Задайте SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY.
            </div>
          )}
          <Kpi icon={Bot} label="ИИ-движок" value={stats?.aiEngine === "openai" ? "OpenAI" : "Local"} foot={`${stats?.aiEngine === "openai" ? "gpt-4o-mini" : "встроенный подбор"} · база: ${stats?.storage === "supabase" ? "Supabase" : "JSON-файл"}`} />
        </div>

        {/* Language distribution bar */}
        {stats && stats.items > 0 && (
          <div className="mb-8 rounded-2xl border bg-card p-5">
            <div className="mb-3 text-sm font-semibold">Распределение по языкам</div>
            <div className="flex h-3 overflow-hidden rounded-full bg-muted">
              {LANGUAGES.map((l) => (
                <div key={l} style={{ width: `${(stats.byLang[l] / stats.items) * 100}%`, background: LANGUAGE_META[l].color }} title={LANGUAGE_META[l].label} />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
              {LANGUAGES.map((l) => (
                <span key={l} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: LANGUAGE_META[l].color }} />{LANGUAGE_META[l].label} — {stats.byLang[l]}</span>
              ))}
            </div>
          </div>
        )}

        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-xl border bg-card p-1">
            {(["items", "leads", "chats"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cn("rounded-lg px-4 py-1.5 text-sm font-medium transition", tab === t ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
                {t === "items" ? "Каталог" : t === "leads" ? <>Заявки{!!stats?.newLeads && <span className="ml-1.5 rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">{stats.newLeads}</span>}</> : "Логи ИИ"}
              </button>
            ))}
          </div>
          {tab === "items" && (
            <div className="relative sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по названию" className={cn(field, "pl-9")} />
            </div>
          )}
        </div>

        {tab === "items" ? (
          <div className="overflow-hidden rounded-2xl border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b bg-muted/40 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr><th className="p-3 pl-5">Название</th><th className="p-3">Тип</th><th className="p-3">Уровень</th><th className="p-3">Цена</th><th className="p-3">Рейтинг</th><th className="p-3 pr-5 text-right">Действия</th></tr>
                </thead>
                <tbody>
                  {visible.map((i) => (
                    <tr key={i.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="p-3 pl-5"><div className="flex items-center gap-3"><Flag lang={i.language} className="text-xl" /><span className="font-medium">{i.title}</span><ExampleBadge item={i} /></div></td>
                      <td className="p-3 text-muted-foreground">{CATEGORY_LABEL[i.category]}</td>
                      <td className="p-3"><span className="rounded-md bg-muted px-2 py-0.5 text-xs">{i.level}</span></td>
                      <td className="p-3 tabular-nums">{formatKZT(i.price)}</td>
                      <td className="p-3"><span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{i.rating}</span></td>
                      <td className="p-3 pr-5">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => { const { id, created_at, ...draft } = i; setEditing({ id, draft }); }} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Редактировать"><Pencil className="h-4 w-4" /></button>
                          {confirmId === i.id ? (
                            <span className="flex items-center gap-1">
                              <button onClick={() => remove(i.id)} className="rounded-lg bg-red-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-600">Удалить</button>
                              <button onClick={() => setConfirmId(null)} className="rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted">Отмена</button>
                            </span>
                          ) : (
                            <button onClick={() => setConfirmId(i.id)} className="rounded-lg p-2 text-muted-foreground hover:bg-red-500/10 hover:text-red-500" aria-label="Удалить"><Trash2 className="h-4 w-4" /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === "leads" ? (
          <LeadsPanel leads={leads} onStatus={async (id, status) => { await api(`/api/admin/leads/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }); refresh(); }} />
        ) : (
          <div className="space-y-3">
            {chats.length === 0 && <div className="rounded-2xl border bg-card p-10 text-center text-sm text-muted-foreground">Пока нет запросов. Попробуйте ИИ-поиск на главной.</div>}
            {chats.map((c) => (
              <div key={c.id} className="rounded-2xl border bg-card p-4">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  <span className={cn("rounded-full px-2 py-0.5 font-semibold uppercase", c.kind === "search" ? "bg-primary/10 text-primary" : c.kind === "support" ? "bg-emerald-500/10 text-emerald-600" : c.kind === "agent" ? "bg-amber-500/10 text-amber-600" : "bg-accent/10 text-accent")}>{c.kind}</span>
                  <span className="rounded-full border px-2 py-0.5">{c.engine}</span>
                  <span>{new Date(c.created_at).toLocaleString("ru-RU")}</span>
                </div>
                <p className="mb-1 text-sm font-medium">“{c.user_query}”</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">{c.ai_response.replace(/\*\*/g, "")}</p>
                {c.item_ids.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {c.item_ids.map((id) => { const it = items.find((x) => x.id === id); return it ? <span key={id} className="rounded-md bg-muted px-2 py-0.5 text-[11px]"><Flag lang={it.language} className="mr-1" />{it.title}</span> : null; })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {editing && (
        <ItemEditor
          initial={editing.draft}
          isNew={!editing.id}
          api={api}
          onClose={() => setEditing(null)}
          onSave={async (draft) => {
            await api(editing.id ? `/api/items/${editing.id}` : "/api/items", { method: editing.id ? "PATCH" : "POST", body: JSON.stringify(draft) });
            setEditing(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}

const STATUS_STYLE: Record<LeadStatus, string> = {
  new: "bg-primary/15 text-primary",
  contacted: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  enrolled: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  rejected: "bg-muted text-muted-foreground",
};

function LeadsPanel({ leads, onStatus }: { leads: Lead[]; onStatus: (id: string, s: LeadStatus) => Promise<void> }) {
  const [filter, setFilter] = useState<LeadStatus | "all">("all");
  const [kind, setKind] = useState<LeadKind | "all">("all");
  const byKind = kind === "all" ? leads : leads.filter((l) => (l.kind ?? "enroll") === kind);
  const shown = filter === "all" ? byKind : byKind.filter((l) => l.status === filter);
  if (!leads.length)
    return <div className="rounded-2xl border bg-card p-10 text-center text-sm text-muted-foreground">Заявок пока нет. Здесь появятся записи на курсы, обращения в поддержку и заявки партнёров.</div>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {(["all", ...LEAD_KINDS] as const).map((k) => (
          <button key={k} onClick={() => setKind(k)}
            className={cn("rounded-lg border px-3 py-1.5 text-xs font-semibold", kind === k ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground")}>
            {k === "all" ? "Все типы" : LEAD_KIND_LABEL[k]} <span className="opacity-60">{k === "all" ? leads.length : leads.filter((l) => (l.kind ?? "enroll") === k).length}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {(["all", ...LEAD_STATUSES] as const).map((st) => (
          <button key={st} onClick={() => setFilter(st)}
            className={cn("rounded-full border px-3 py-1 text-xs font-medium", filter === st ? "border-transparent bg-foreground text-background" : "text-muted-foreground")}>
            {st === "all" ? "Все" : LEAD_STATUS_LABEL[st]} <span className="opacity-60">{st === "all" ? byKind.length : byKind.filter((l) => l.status === st).length}</span>
          </button>
        ))}
      </div>
      {shown.map((l) => (
        <div key={l.id} className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              <span className={cn("rounded-full px-2 py-0.5 font-semibold", STATUS_STYLE[l.status])}>{LEAD_STATUS_LABEL[l.status]}</span>
              {(l.kind ?? "enroll") !== "enroll" && <span className="rounded-full bg-accent/10 px-2 py-0.5 font-semibold text-accent">{LEAD_KIND_LABEL[l.kind!]}</span>}
              <span>{new Date(l.created_at).toLocaleString("ru-RU")}</span>
              {l.preferred_time && <span className="rounded-full border px-2 py-0.5">🕒 {l.preferred_time}</span>}
            </div>
            <div className="font-semibold">{l.name} <span className="font-normal text-muted-foreground">→ {l.item_title}</span></div>
            <div className="mt-0.5 flex items-center gap-1.5 text-sm"><Phone className="h-3.5 w-3.5 text-primary" /><span className="select-all">{l.contact}</span></div>
            {l.message && <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">“{l.message}”</p>}
          </div>
          <select aria-label="Статус заявки" value={l.status} onChange={(e) => onStatus(l.id, e.target.value as LeadStatus)} className={cn(field, "sm:w-40")}>
            {LEAD_STATUSES.map((st) => <option key={st} value={st}>{LEAD_STATUS_LABEL[st]}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

function Kpi({ icon: Icon, label, value, foot, highlight }: { icon: React.ElementType; label: string; value: React.ReactNode; foot?: string; highlight?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border bg-card p-5", highlight && "border-primary/50 ring-1 ring-primary/30")}>
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
      <div className="mb-3 flex items-center gap-2 text-xs font-medium text-muted-foreground"><Icon className="h-4 w-4 text-primary" />{label}</div>
      <div className="font-display text-2xl font-semibold sm:text-3xl">{value}</div>
      {foot && <div className="mt-1 truncate text-xs text-muted-foreground">{foot}</div>}
    </div>
  );
}

function Login({ onLogin, error }: { onLogin: (password: string) => Promise<void>; error: string }) {
  const [t, setT] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="mesh-bg absolute inset-0" />
      <div className="grid-bg absolute inset-0" />
      <form onSubmit={async (e) => { e.preventDefault(); if (!t || busy) return; setBusy(true); await onLogin(t); setBusy(false); }} className="glass relative w-full max-w-sm rounded-3xl p-8">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Lock className="h-5 w-5" /></div>
        <h1 className="mb-1 text-center text-lg font-semibold">Вход в кабинет</h1>
        <p className="mb-6 text-center text-sm text-muted-foreground">{process.env.NEXT_PUBLIC_DEMO === "1" ? <>Демо-версия: пароль <code className="rounded bg-muted px-1">admin</code></> : "Только для администратора сайта"}</p>
        <input type="password" value={t} onChange={(e) => setT(e.target.value)} placeholder="Пароль" aria-label="Пароль" autoComplete="current-password" className={cn(field, "mb-3 h-11")} autoFocus />
        {error && <p className="mb-3 text-center text-sm text-red-500">{error}</p>}
        <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Войти"}</Button>
        <Link href="/" className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground">← Вернуться на сайт</Link>
      </form>
    </div>
  );
}

function L({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={cn("block", className)}><span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>{children}</label>;
}

function ItemEditor({ initial, isNew, onClose, onSave, api }: {
  initial: Draft; isNew: boolean; onClose: () => void; onSave: (d: Draft) => Promise<void>;
  api: (url: string, init?: RequestInit) => Promise<{ pros: string; cons: string }>;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [tags, setTags] = useState(initial.tags.join(", "));
  const [busy, setBusy] = useState<"" | "save" | "ai">("");
  const [err, setErr] = useState("");
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));
  const tagList = () => tags.split(",").map((t) => t.trim()).filter(Boolean);

  async function genSummary() {
    setBusy("ai"); setErr("");
    try {
      const s = await api("/api/ai/summary", { method: "POST", body: JSON.stringify({ title: d.title, description: d.description, tags: tagList() }) });
      set("ai_summary", { pros: s.pros, cons: s.cons });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(""); }
  }

  async function save() {
    setBusy("save"); setErr("");
    try { await onSave({ ...d, tags: tagList() }); } catch (e) { setErr((e as Error).message); setBusy(""); }
  }

  return (
    <Modal open onClose={onClose}>
      <h2 className="font-display mb-5 text-xl font-semibold">{isNew ? "Новая карточка" : "Редактирование"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <L label="Название / имя" className="sm:col-span-2"><input className={field} value={d.title} onChange={(e) => set("title", e.target.value)} /></L>
        <L label="Адрес страницы (пусто — создать из названия)" className="sm:col-span-2">
          <div className="flex items-center rounded-xl border bg-background pl-3 text-sm focus-within:ring-2 focus-within:ring-primary/30">
            <span className="shrink-0 text-muted-foreground">/catalog/</span>
            <input className="h-10 min-w-0 flex-1 bg-transparent pr-3 outline-none" value={d.slug} placeholder="anna-li-business-english" onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />
          </div>
        </L>
        <L label="Язык"><select className={field} value={d.language} onChange={(e) => set("language", e.target.value as Draft["language"])}>{LANGUAGES.map((l) => <option key={l} value={l}>{LANGUAGE_META[l].label}</option>)}</select></L>
        <L label="Тип"><select className={field} value={d.category} onChange={(e) => set("category", e.target.value as Draft["category"])}>{CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}</select></L>
        <L label="Уровень"><select className={field} value={d.level} onChange={(e) => set("level", e.target.value as Draft["level"])}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></L>
        <div className="grid grid-cols-[1fr_110px] gap-2">
          <L label="Цена, ₸"><input type="number" className={field} value={d.price} onChange={(e) => set("price", +e.target.value)} /></L>
          <L label="За"><select className={field} value={d.price_unit} onChange={(e) => set("price_unit", e.target.value as Draft["price_unit"])}><option value="lesson">урок</option><option value="month">месяц</option><option value="course">курс</option></select></L>
        </div>
        <L label="Цели" className="sm:col-span-2">
          <div className="flex flex-wrap gap-1.5">
            {GOALS.map((g) => {
              const on = d.goals.includes(g);
              return <button type="button" key={g} onClick={() => set("goals", on ? d.goals.filter((x) => x !== g) : [...d.goals, g])}
                className={cn("rounded-full border px-3 py-1 text-xs", on ? "border-transparent bg-foreground text-background" : "text-muted-foreground")}>{GOAL_LABEL[g]}</button>;
            })}
          </div>
        </L>
        <L label="Описание" className="sm:col-span-2"><textarea rows={4} className={cn(field, "h-auto py-2")} value={d.description} onChange={(e) => set("description", e.target.value)} /></L>
        <L label="Теги (через запятую)" className="sm:col-span-2"><input className={field} value={tags} onChange={(e) => setTags(e.target.value)} /></L>
        <div className="rounded-2xl border border-dashed bg-muted/40 p-4 sm:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold">AI-выжимка</span>
            <Button type="button" size="sm" variant="outline" onClick={genSummary} disabled={busy !== "" || d.description.length < 10}>
              {busy === "ai" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-primary" />}Сгенерировать
            </Button>
          </div>
          <div className="grid gap-2">
            <input className={field} placeholder="💡 Плюсы" value={d.ai_summary.pros} onChange={(e) => set("ai_summary", { ...d.ai_summary, pros: e.target.value })} />
            <input className={field} placeholder="⚠️ Минусы" value={d.ai_summary.cons} onChange={(e) => set("ai_summary", { ...d.ai_summary, cons: e.target.value })} />
          </div>
        </div>
        <L label="Рейтинг"><input type="number" step="0.1" min="0" max="5" className={field} value={d.rating} onChange={(e) => set("rating", +e.target.value)} /></L>
        <L label="Отзывов"><input type="number" className={field} value={d.reviews_count} onChange={(e) => set("reviews_count", +e.target.value)} /></L>
        <L label="Ссылка" className="sm:col-span-2"><input className={field} placeholder="https://" value={d.link} onChange={(e) => set("link", e.target.value)} /></L>
      </div>
      {err && <p className="mt-4 text-sm text-red-500">{err}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Отмена</Button>
        <Button variant="gradient" onClick={save} disabled={busy !== "" || d.title.length < 2}>{busy === "save" && <Loader2 className="h-4 w-4 animate-spin" />}Сохранить</Button>
      </div>
    </Modal>
  );
}
