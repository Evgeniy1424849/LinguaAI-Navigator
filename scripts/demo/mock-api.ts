import { runLocalAgent } from "@/lib/agent";
import { localSupportAnswer } from "@/lib/support";
// In-browser stand-in for the Next.js API routes: same request/response shapes, local AI engine.
import { buildSeed } from "@/lib/seed";
import { applyFilters } from "@/lib/filters";
import { describeIntent, localAnswer, localSummary, parseIntent, rank, scopeItems } from "@/lib/navigator";
import { LANGUAGES, type AiChatLog, type Item, type Lead } from "@/lib/types";
import { uniqueSlug } from "@/lib/slug";

const items: Item[] = buildSeed();
const chats: AiChatLog[] = [];
const leads: Lead[] = [];
let demoAdmin = false;
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const reply = (data: unknown, status = 200) =>
  new Promise<Response>((r) => setTimeout(() => r(new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } })), 350));

export function installMockApi() {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, location.href);
    if (!url.pathname.startsWith("/api/")) return realFetch(input, init);
    const method = (init?.method || "GET").toUpperCase();
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    const p = url.pathname;
    const log = (kind: AiChatLog["kind"], q: string, a: string, ids: string[]) =>
      chats.unshift({ id: uid(), kind, user_query: q, ai_response: a, item_ids: ids, engine: "local", created_at: new Date().toISOString() });

    if (p === "/api/ai/search") {
      const intent = parseIntent(body.query);
      const results = rank(scopeItems(items, body.scope), intent, 3);
      const summary = `Подобрал ${results.length} варианта по вашему запросу.`;
      log("search", body.query, summary, results.map((r) => r.item.id));
      return reply({ intent, chips: describeIntent(intent), summary, results, engine: "local" });
    }
    if (p === "/api/ai/chat") {
      const msgs = body.messages as { role: string; content: string }[];
      const ctx = msgs.filter((m) => m.role === "user").map((m) => m.content).join(". ");
      const { answer, ids } = localAnswer(ctx, items);
      log("chat", msgs[msgs.length - 1].content, answer, ids);
      return reply({ answer, items: ids.map((id) => items.find((i) => i.id === id)), engine: "local" });
    }
    if (p === "/api/ai/summary") return reply({ ...localSummary(body.description, body.tags || []), engine: "local" });
    if (p === "/api/admin/session") {
      if (method === "POST") {
        if (body.password !== "admin") return reply({ error: "Неверный пароль (в демо: admin)" }, 401);
        demoAdmin = true;
      }
      if (method === "DELETE") demoAdmin = false;
      return reply({ admin: demoAdmin, configured: true });
    }
    if (p === "/api/admin/stats") {
      const byLang: Record<string, number> = Object.fromEntries(LANGUAGES.map((l) => [l, 0]));
      items.forEach((i) => byLang[i.language]++);
      return reply({
        items: items.length, chats: chats.length, byLang, aiEngine: "local", storage: "demo",
        leads: leads.length, newLeads: leads.filter((l) => l.status === "new").length,
        avgRating: Math.round((items.reduce((s, i) => s + i.rating, 0) / (items.length || 1)) * 100) / 100,
        reviews: items.reduce((s, i) => s + i.reviews_count, 0),
      });
    }
    if (p === "/api/admin/chats") return reply({ chats });
    if (p === "/api/admin/leads") return reply({ leads });
    if (p === "/api/agent" && method === "POST") {
      const result = await runLocalAgent(body.messages || [], {
        items,
        createLead: async (data) => {
          const lead: Lead = { ...data, id: uid(), status: "new", created_at: new Date().toISOString() };
          leads.unshift(lead);
          return { id: lead.id };
        },
      }, body.shown_ids || []);
      const last = [...(body.messages || [])].reverse().find((m: { role: string }) => m.role === "user")?.content || "";
      chats.unshift({ id: uid(), kind: "agent", user_query: last, ai_response: result.answer, item_ids: result.items.map((i) => i.id), engine: "local", created_at: new Date().toISOString() });
      return reply(result);
    }
    if (p === "/api/support/chat" && method === "POST") {
      const last = [...(body.messages || [])].reverse().find((m: { role: string }) => m.role === "user")?.content || "";
      const { answer, handoff } = localSupportAnswer(last);
      chats.unshift({ id: uid(), kind: "support", user_query: last, ai_response: answer, item_ids: [], engine: "local", created_at: new Date().toISOString() });
      return reply({ answer, handoff, engine: "local" });
    }
    if (p === "/api/leads" && method === "POST") {
      const kind = body.kind || "enroll";
      const item = kind === "enroll" ? items.find((i) => i.id === body.item_id) : undefined;
      if (kind === "enroll" && !item) return reply({ error: "Курс не найден" }, 404);
      if (String(body.name || "").trim().length < 2) return reply({ error: "Укажите имя" }, 422);
      if (String(body.contact || "").trim().length < 5) return reply({ error: "Укажите телефон, Telegram или email" }, 422);
      if (kind !== "enroll" && String(body.message || "").trim().length < 5) return reply({ error: "Опишите вопрос" }, 422);
      const title = item ? item.title : kind === "support" ? "Обращение в поддержку" : "Заявка на размещение";
      const lead: Lead = { id: uid(), kind, item_id: item?.id ?? "", item_title: title, name: body.name, contact: body.contact,
        preferred_time: body.preferred_time || "", message: body.message || "", status: "new", created_at: new Date().toISOString() };
      leads.unshift(lead);
      return reply({ ok: true, id: lead.id }, 201);
    }
    const lm = p.match(/^\/api\/admin\/leads\/(.+)$/);
    if (lm && method === "PATCH") {
      const lead = leads.find((l) => l.id === lm[1]);
      if (!lead) return reply({ error: "Not found" }, 404);
      lead.status = body.status;
      return reply({ lead });
    }
    if (p === "/api/items" && method === "GET") {
      const f = Object.fromEntries(url.searchParams) as any;
      const list = applyFilters(items, { ...f, maxPrice: f.maxPrice ? +f.maxPrice : undefined });
      return reply({ items: list, total: list.length });
    }
    if (p === "/api/items" && method === "POST") {
      const item = { ...body, slug: uniqueSlug(body.slug || body.title, new Set(items.map((i) => i.slug))), id: uid(), created_at: new Date().toISOString() } as Item;
      items.unshift(item);
      return reply({ item }, 201);
    }
    const m = p.match(/^\/api\/items\/(.+)$/);
    if (m) {
      const idx = items.findIndex((i) => i.id === m[1]);
      if (idx < 0) return reply({ error: "Not found" }, 404);
      if (method === "PATCH") { items[idx] = { ...items[idx], ...body }; return reply({ item: items[idx] }); }
      if (method === "DELETE") { items.splice(idx, 1); return reply({ ok: true }); }
      return reply({ item: items[idx] });
    }
    return reply({ error: "Not found" }, 404);
  };
  return items;
}
