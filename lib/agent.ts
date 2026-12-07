// LinguaAI agent: an assistant that uses tools instead of only answering in text.
// It searches the catalog, compares options, controls the page (filters, favorites, compare, item modal),
// answers support questions and creates enrollment / support requests.
// This module is isomorphic: the OpenAI loop (lib/agent-openai.ts) and the offline planner below share
// the same tools, so the static demo and a server without an LLM key behave like the real agent.

import { applyFilters } from "./filters";
import { describeIntent, parseIntent, rank } from "./navigator";
import { localSupportAnswer, searchFaq } from "./support";
import { LANGUAGE_CODES, LANGUAGE_INFO, type Language } from "./languages";
import {
  CATEGORIES, CATEGORY_LABEL, GOALS, LEVELS, PRICE_UNIT_LABEL,
  type Category, type Goal, type Item, type Level,
} from "./types";
import { formatNum } from "./utils";

// ─── Public shapes ───────────────────────────────────────────────────────────

/** Things the browser should do after the agent answers. */
export type AgentAction =
  | { type: "open_item"; id: string }
  | { type: "compare"; ids: string[] }
  | { type: "favorite"; ids: string[] }
  | { type: "filter_language"; language: Language | null };

export type StepIcon = "search" | "details" | "compare" | "ui" | "help" | "enroll" | "ticket";
/** One tool call, shown in the chat as "what the agent did". */
export interface AgentStep { icon: StepIcon; label: string }

export interface AgentResult {
  answer: string;
  items: Item[]; // cards to show under the answer
  actions: AgentAction[];
  steps: AgentStep[];
  lead?: { id: string; kind: "enroll" | "support"; title: string; contact: string };
  engine: "openai" | "local";
}

export interface AgentMessage { role: "user" | "assistant"; content: string }

export interface AgentContext {
  items: Item[];
  /** Persists a request (enrollment or support) and returns its id. */
  createLead: (data: { kind: "enroll" | "support"; item_id: string; item_title: string; name: string; contact: string; preferred_time: string; message: string }) => Promise<{ id: string }>;
}

/** Mutable state collected while tools run. */
export interface AgentState {
  steps: AgentStep[];
  actions: AgentAction[];
  shown: string[]; // ids of cards to display
  lastSearch: string[];
  lead?: AgentResult["lead"];
}
export const newState = (): AgentState => ({ steps: [], actions: [], shown: [], lastSearch: [] });

// ─── Tool definitions (OpenAI function-calling format) ───────────────────────

const str = (description: string, extra: object = {}) => ({ type: "string", description, ...extra });

export const AGENT_TOOLS = [
  {
    type: "function",
    function: {
      name: "search_catalog",
      description: "Найти курсы, школы, клубы и репетиторов в каталоге. Используй перед любой рекомендацией.",
      parameters: {
        type: "object",
        properties: {
          query: str("Запрос пользователя своими словами: цель, уровень, пожелания"),
          language: str("Код языка", { enum: [...LANGUAGE_CODES] }),
          category: str("Формат", { enum: [...CATEGORIES] }),
          level: str("Уровень", { enum: LEVELS.filter((l) => l !== "All") }),
          goal: str("Цель", { enum: [...GOALS] }),
          max_price: { type: "number", description: "Максимальная цена в тенге" },
          limit: { type: "integer", description: "Сколько вернуть, 1–6 (по умолчанию 3)" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_item_details",
      description: "Полная информация об элементе каталога: описание, теги, плюсы и минусы.",
      parameters: { type: "object", properties: { id: str("id элемента") }, required: ["id"] },
    },
  },
  {
    type: "function",
    function: {
      name: "compare_items",
      description: "Сравнить 2–3 элемента по цене, рейтингу, уровню и целям. Открывает у пользователя таблицу сравнения.",
      parameters: { type: "object", properties: { ids: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 3 } }, required: ["ids"] },
    },
  },
  {
    type: "function",
    function: {
      name: "page_action",
      description: "Управлять страницей пользователя: открыть карточку, добавить в избранное или сравнение, отфильтровать каталог по языку, показать карточки в чате.",
      parameters: {
        type: "object",
        properties: {
          action: str("Действие", { enum: ["show_cards", "open_item", "add_to_favorites", "add_to_compare", "filter_language"] }),
          ids: { type: "array", items: { type: "string" }, description: "id элементов (для карточек, избранного, сравнения, открытия)" },
          language: str("Код языка для filter_language или 'all' чтобы сбросить", { enum: [...LANGUAGE_CODES, "all"] }),
        },
        required: ["action"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "search_help",
      description: "Найти ответ в базе знаний поддержки: оплата, возврат, запись, данные, партнёрство.",
      parameters: { type: "object", properties: { question: str("Вопрос пользователя") }, required: ["question"] },
    },
  },
  {
    type: "function",
    function: {
      name: "create_enrollment",
      description: "Записать пользователя на курс (отправить заявку школе). Вызывай ТОЛЬКО когда пользователь сам сообщил имя и контакт и явно попросил записать его на конкретный вариант.",
      parameters: {
        type: "object",
        properties: {
          item_id: str("id курса"),
          name: str("Имя пользователя"),
          contact: str("Телефон, Telegram или email"),
          preferred_time: str("Удобное время, если назвал"),
          comment: str("Комментарий: уровень, цель"),
        },
        required: ["item_id", "name", "contact"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_support_ticket",
      description: "Передать вопрос живому оператору поддержки. Только когда пользователь дал имя и контакт.",
      parameters: {
        type: "object",
        properties: { name: str("Имя"), contact: str("Телефон, Telegram или email"), message: str("Суть вопроса") },
        required: ["name", "contact", "message"],
      },
    },
  },
] as const;

export const AGENT_SYSTEM = `Ты — ИИ-агент LinguaAI Navigator: помогаешь выбрать языковой курс или репетитора (20 языков, Казахстан, цены в тенге) и доводишь человека до записи.
У тебя есть инструменты — пользуйся ими, а не выдумывай:
- Перед рекомендацией всегда вызывай search_catalog. Рекомендуй только найденное.
- Чтобы показать варианты в чате, вызови page_action(show_cards). Когда язык понятен, отфильтруй каталог на странице: page_action(filter_language).
- Попросили сравнить — compare_items. Попросили сохранить — page_action(add_to_favorites).
- Вопросы об оплате, возврате, данных, партнёрстве — search_help.
- Запись: сначала узнай имя и контакт, потом create_enrollment. Никогда не выдумывай имя или телефон. Никогда не проси данные банковских карт.
- Нужен живой человек — create_support_ticket (с именем и контактом).
Отвечай по-русски, кратко (до 6 предложений), в markdown, названия выделяй **жирным**, id в тексте не пиши. В конце предложи следующий шаг.`;

// ─── Tool execution ──────────────────────────────────────────────────────────

const isLang = (v: unknown): v is Language => typeof v === "string" && (LANGUAGE_CODES as readonly string[]).includes(v);
const inList = <T extends string>(list: readonly T[], v: unknown): T | undefined => (list as readonly string[]).includes(v as string) ? (v as T) : undefined;

function brief(i: Item, reason?: string) {
  return {
    id: i.id, title: i.title, language: LANGUAGE_INFO[i.language].label, format: CATEGORY_LABEL[i.category], level: i.level,
    price: `${i.price} ₸ ${PRICE_UNIT_LABEL[i.price_unit]}`, rating: i.rating, reviews: i.reviews_count,
    pros: i.ai_summary.pros, cons: i.ai_summary.cons, ...(reason ? { why: reason } : {}),
  };
}

const uniq = (ids: string[]) => [...new Set(ids)];

export async function runTool(name: string, args: Record<string, unknown>, ctx: AgentContext, st: AgentState): Promise<unknown> {
  const byId = (id: unknown) => ctx.items.find((i) => i.id === id);

  switch (name) {
    case "search_catalog": {
      const language = isLang(args.language) ? args.language : undefined;
      const category = inList<Category>(CATEGORIES, args.category);
      const level = inList<Level>(LEVELS, args.level);
      const goal = inList<Goal>(GOALS, args.goal);
      const maxPrice = typeof args.max_price === "number" && args.max_price > 0 ? args.max_price : undefined;
      const limit = Math.min(6, Math.max(1, Number(args.limit) || 3));
      const query = typeof args.query === "string" ? args.query : "";

      const intent = parseIntent(query);
      const lang = language ?? intent.language;
      let pool = applyFilters(ctx.items, { language: lang, category, level, goal });
      if (maxPrice) pool = pool.filter((i) => i.price <= maxPrice || i.price_unit !== "lesson");
      const recs = rank(pool.length ? pool : applyFilters(ctx.items, { language: lang }), { ...intent, language: lang, category: category ?? intent.category, level: level ?? intent.level, budget: maxPrice ?? intent.budget }, limit);
      st.lastSearch = recs.map((r) => r.item.id);

      const facets = describeIntent({ ...intent, language: lang, category: category ?? intent.category, level: level ?? intent.level, budget: maxPrice ?? intent.budget, goals: goal ? uniq([...intent.goals, goal]) as Goal[] : intent.goals });
      st.steps.push({ icon: "search", label: `Искал в каталоге${facets.length ? `: ${facets.join(", ")}` : ""} — найдено ${recs.length}` });
      return { results: recs.map((r) => brief(r.item, r.reason)) };
    }

    case "get_item_details": {
      const it = byId(args.id);
      if (!it) return { error: "Не найдено" };
      st.steps.push({ icon: "details", label: `Изучил карточку «${it.title}»` });
      return { ...brief(it), description: it.description, tags: it.tags, goals: it.goals };
    }

    case "compare_items": {
      const items = (Array.isArray(args.ids) ? args.ids : []).map(byId).filter(Boolean).slice(0, 3) as Item[];
      if (items.length < 2) return { error: "Нужно минимум 2 существующих id" };
      st.actions.push({ type: "compare", ids: items.map((i) => i.id) });
      st.shown = uniq([...st.shown, ...items.map((i) => i.id)]);
      st.steps.push({ icon: "compare", label: `Сравнил ${items.length} варианта и открыл таблицу` });
      // "cheapest" only makes sense within one price unit (lesson vs month)
      const unit = items.map((i) => i.price_unit).sort((a, b) => items.filter((i) => i.price_unit === b).length - items.filter((i) => i.price_unit === a).length)[0];
      const sameUnit = items.filter((i) => i.price_unit === unit);
      const cheapest = sameUnit.length > 1 ? [...sameUnit].sort((a, b) => a.price - b.price)[0] : undefined;
      const best = [...items].sort((a, b) => b.rating - a.rating || b.reviews_count - a.reviews_count)[0];
      return { items: items.map((i) => brief(i)), cheapest: cheapest?.title, best_rated: best.title, mixed_price_units: sameUnit.length !== items.length };
    }

    case "page_action": {
      const ids = (Array.isArray(args.ids) ? args.ids : []).filter((id) => byId(id)) as string[];
      const act = args.action;
      if (act === "filter_language") {
        const language = isLang(args.language) ? args.language : null;
        st.actions.push({ type: "filter_language", language });
        st.steps.push({ icon: "ui", label: language ? `Отфильтровал каталог: ${LANGUAGE_INFO[language].label.toLowerCase()}` : "Сбросил фильтр языка" });
        return { ok: true };
      }
      if (!ids.length) return { error: "Передай существующие ids" };
      if (act === "show_cards") { st.shown = uniq([...st.shown, ...ids]).slice(0, 4); return { ok: true }; }
      if (act === "open_item") { st.actions.push({ type: "open_item", id: ids[0] }); st.steps.push({ icon: "ui", label: `Открыл карточку «${byId(ids[0])!.title}»` }); return { ok: true }; }
      if (act === "add_to_favorites") { st.actions.push({ type: "favorite", ids }); st.steps.push({ icon: "ui", label: `Добавил в избранное: ${ids.length}` }); return { ok: true }; }
      if (act === "add_to_compare") { st.actions.push({ type: "compare", ids: ids.slice(0, 3) }); st.steps.push({ icon: "ui", label: `Добавил к сравнению: ${Math.min(3, ids.length)}` }); return { ok: true }; }
      return { error: "Неизвестное действие" };
    }

    case "search_help": {
      const hits = searchFaq(String(args.question ?? ""), 2);
      st.steps.push({ icon: "help", label: hits.length ? `Нашёл в базе знаний: «${hits[0].q}»` : "Искал в базе знаний — точного ответа нет" });
      return { answers: hits.map((h) => ({ q: h.q, a: h.a })) };
    }

    case "create_enrollment": {
      const it = byId(args.item_id);
      const name = String(args.name ?? "").trim(), contact = String(args.contact ?? "").trim();
      if (!it) return { error: "Курс не найден" };
      if (name.length < 2 || contact.length < 5) return { error: "Нужны имя и контакт пользователя — спроси их" };
      if (st.lead) return { error: "Заявка уже создана в этом ответе" };
      const { id } = await ctx.createLead({ kind: "enroll", item_id: it.id, item_title: it.title, name, contact, preferred_time: String(args.preferred_time ?? "").slice(0, 80), message: String(args.comment ?? "").slice(0, 1000) });
      st.lead = { id, kind: "enroll", title: it.title, contact };
      st.shown = uniq([it.id, ...st.shown]);
      st.steps.push({ icon: "enroll", label: `Отправил заявку на «${it.title}»` });
      return { ok: true, lead_id: id };
    }

    case "create_support_ticket": {
      const name = String(args.name ?? "").trim(), contact = String(args.contact ?? "").trim(), message = String(args.message ?? "").trim();
      if (name.length < 2 || contact.length < 5) return { error: "Нужны имя и контакт пользователя — спроси их" };
      if (message.length < 5) return { error: "Опиши суть вопроса" };
      if (st.lead) return { error: "Обращение уже создано" };
      const { id } = await ctx.createLead({ kind: "support", item_id: "", item_title: "Обращение в поддержку", name, contact, preferred_time: "", message: message.slice(0, 1500) });
      st.lead = { id, kind: "support", title: "Обращение в поддержку", contact };
      st.steps.push({ icon: "ticket", label: "Передал вопрос оператору поддержки" });
      return { ok: true, ticket_id: id };
    }
  }
  return { error: `Неизвестный инструмент ${name}` };
}

/** Packs the state into the response. Falls back to the last search for cards. */
export function finish(answer: string, ctx: AgentContext, st: AgentState, engine: AgentResult["engine"]): AgentResult {
  const ids = st.shown.length ? st.shown : st.lastSearch.slice(0, 3);
  return {
    answer, engine, steps: st.steps, actions: st.actions, lead: st.lead,
    items: ids.map((id) => ctx.items.find((i) => i.id === id)).filter(Boolean) as Item[],
  };
}

// ─── Offline planner: same tools, rule-based decisions ───────────────────────

const PHONE = /(?:\+?\d[\d\s\-()]{8,}\d)/;
const HANDLE = /(^|\s)@[a-z0-9_]{4,}/i;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/;
const ORDINALS: [RegExp, number][] = [[/перв|1-?й|№\s?1\b|\b1\b/, 0], [/втор|2-?й|№\s?2\b|\b2\b/, 1], [/трет|3-?й|№\s?3\b|\b3\b/, 2]];
const ASK_CONTACT = "напишите имя и телефон";

export function extractContact(s: string) {
  return s.match(EMAIL)?.[0] ?? s.match(HANDLE)?.[0].trim() ?? s.match(PHONE)?.[0].trim();
}
export function extractName(s: string, contact?: string) {
  const m = s.match(/(?:меня зовут|зовут|я\s*[-—–]?)\s+([A-ZА-ЯЁӘҒҚҢӨҰҮҺІ][a-zа-яёәғқңөұүһі]+)/);
  if (m) return m[1];
  // "Айгерим, +7 701…" — a capitalised first word right before the contact
  const head = (contact ? s.split(contact)[0] : s).trim().replace(/[,.:;—-]+$/, "").trim();
  const w = head.split(/\s+/);
  return w.length >= 1 && w.length <= 3 && /^[A-ZА-ЯЁӘҒҚҢӨҰҮҺІ]/.test(w[0]) ? w[0].replace(/[^\p{L}-]/gu, "") : undefined;
}

function pickReferenced(text: string, ctx: AgentContext, shown: string[]): Item | undefined {
  const s = text.toLowerCase();
  const named = ctx.items.find((i) => {
    const head = i.title.split(" — ")[0].toLowerCase();
    return head.length > 3 && s.includes(head);
  });
  if (named) return named;
  for (const [re, idx] of ORDINALS) if (re.test(s) && shown[idx]) return ctx.items.find((i) => i.id === shown[idx]);
  return shown[0] ? ctx.items.find((i) => i.id === shown[0]) : undefined;
}

const NEXT = "\n\nМогу **сравнить** эти варианты, **добавить в избранное** или сразу **записать вас** — просто напишите.";

/** Rule-based agent used when no LLM is available. Calls the same tools as the OpenAI agent. */
export async function runLocalAgent(messages: AgentMessage[], ctx: AgentContext, shownIds: string[] = []): Promise<AgentResult> {
  const st = newState();
  const text = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const s = text.toLowerCase().replace(/ё/g, "е");
  const prevAssistant = [...messages].reverse().find((m) => m.role === "assistant")?.content ?? "";
  const shown = shownIds.filter((id) => ctx.items.some((i) => i.id === id));
  const contact = extractContact(text);
  const name = extractName(text, contact);
  const human = /оператор|живой|человек|менеджер|жалоб|претенз/.test(s) || (prevAssistant.startsWith("Подключу оператора") && !!contact);

  // 1) Enrollment: explicit request, or the user answers our "name and phone?" question.
  const wantsEnroll = /запиш|записат|оформи|хочу на (него|нее|этот|эту)|бронир/.test(s) || (prevAssistant.includes(ASK_CONTACT) && !!contact);
  if (wantsEnroll && !human) {
    const target = pickReferenced(text, ctx, shown);
    if (!target) {
      await runTool("search_catalog", { query: text }, ctx, st);
      return finish("Сначала подберём вариант — вот лучшие под ваш запрос. Скажите, на какой записать (например, «запиши на первый»).", ctx, st, "local");
    }
    if (!contact || !name) {
      st.shown = [target.id];
      st.steps.push({ icon: "details", label: `Выбрал «${target.title}»` });
      return finish(`Отлично, оформлю заявку на **${target.title}** (${formatNum(target.price)} ₸ ${PRICE_UNIT_LABEL[target.price_unit]}).\n\nЧтобы школа связалась с вами, ${ASK_CONTACT} или Telegram — например: «Айгерим, +7 701 123 45 67».`, ctx, st, "local");
    }
    const time = ["утр", "днем", "вечер", "выходн"].find((t) => s.includes(t));
    const r = (await runTool("create_enrollment", { item_id: target.id, name, contact, preferred_time: time ? { утр: "Утро", днем: "День", вечер: "Вечер", выходн: "Выходные" }[time] : "" }, ctx, st)) as { ok?: boolean; error?: string };
    if (!r.ok) return finish(`Не получилось отправить заявку: ${r.error}.`, ctx, st, "local");
    return finish(`Готово ✅ Заявка на **${target.title}** отправлена.\n\n${name}, школа свяжется с вами по контакту **${contact}**, обычно в течение дня. Если не ответят — напишите сюда, я передам вопрос поддержке.`, ctx, st, "local");
  }

  // 2) Human operator / support ticket.
  if (human) {
    if (contact && name) {
      await runTool("create_support_ticket", { name, contact, message: text }, ctx, st);
      return finish(`Передал ваш вопрос оператору ✅ Ответим на **${contact}** в рабочее время.`, ctx, st, "local");
    }
    st.steps.push({ icon: "ticket", label: "Готовлю обращение к оператору" });
    return finish("Подключу оператора. Напишите в одном сообщении имя, контакт (телефон или Telegram) и суть вопроса — например: «Айгерим, @aigerim, не перезвонили по заявке».", ctx, st, "local");
  }

  // 3) Compare what we showed (or search first).
  if (/сравн|что лучше|чем отлича|разниц/.test(s)) {
    let ids = shown.slice(0, 3);
    if (ids.length < 2) { await runTool("search_catalog", { query: text }, ctx, st); ids = st.lastSearch.slice(0, 3); }
    const r = (await runTool("compare_items", { ids }, ctx, st)) as { cheapest?: string; best_rated?: string; mixed_price_units?: boolean; error?: string };
    if (r.error) return finish("Пока нечего сравнивать — опишите, что ищете, и я подберу варианты.", ctx, st, "local");
    const verdict = r.cheapest && r.cheapest !== r.best_rated
      ? `самый доступный — **${r.cheapest}**, лучший по рейтингу и отзывам — **${r.best_rated}**.`
      : `лидер по рейтингу и отзывам — **${r.best_rated}**${r.cheapest === r.best_rated ? ", и он же дешевле" : ""}.`;
    const units = r.mixed_price_units ? " Учтите: цены указаны в разных единицах (за урок и за месяц)." : "";
    return finish(`Открыл таблицу сравнения. Коротко: ${verdict}${units}\n\nЗаписать вас на один из них?`, ctx, st, "local");
  }

  // 4) Page control on shown cards.
  if (shown.length && /избранн|сохрани|запомни/.test(s)) {
    await runTool("page_action", { action: "add_to_favorites", ids: shown.slice(0, 3) }, ctx, st);
    return finish("Сохранил в избранное ❤ — их видно по сердечку в шапке сайта.\n\nМогу **сравнить** их или сразу **записать вас** на один из вариантов.", ctx, st, "local");
  }
  if (shown.length && /открой|подробн|расскажи (про|о)|покажи (перв|втор|трет)/.test(s)) {
    const it = pickReferenced(text, ctx, shown)!;
    await runTool("page_action", { action: "open_item", ids: [it.id] }, ctx, st);
    await runTool("get_item_details", { id: it.id }, ctx, st);
    st.shown = [it.id];
    return finish(`Открыл **${it.title}**.\n\n💡 ${it.ai_summary.pros}\n⚠️ ${it.ai_summary.cons}\n\nЗаписать вас?`, ctx, st, "local");
  }
  if (/сбрось|все языки|покажи вс[её]/.test(s)) {
    await runTool("page_action", { action: "filter_language", language: "all" }, ctx, st);
    return finish("Сбросил фильтр — в каталоге снова все языки.", ctx, st, "local");
  }

  // 5) Support question (no learning intent detected).
  const intent = parseIntent(messages.filter((m) => m.role === "user").map((m) => m.content).join(". "));
  const ownIntent = parseIntent(text);
  if (!ownIntent.language && searchFaq(text, 1).length) {
    await runTool("search_help", { question: text }, ctx, st);
    return finish(localSupportAnswer(text).answer, ctx, st, "local");
  }

  // 6) Default: search, show cards, filter the page by language.
  const query = messages.filter((m) => m.role === "user").map((m) => m.content).slice(-3).join(". ");
  const res = (await runTool("search_catalog", { query }, ctx, st)) as { results: ReturnType<typeof brief>[] };
  if (intent.language) await runTool("page_action", { action: "filter_language", language: intent.language }, ctx, st);
  st.shown = st.lastSearch.slice(0, 3);
  if (!res.results.length) return finish("Не нашёл подходящих вариантов. Попробуйте изменить бюджет или формат.", ctx, st, "local");

  const facets = describeIntent(intent);
  const top = res.results[0];
  const intro = facets.length ? `Понял: ${facets.join(" · ")}.` : "Вот лучшие варианты по рейтингу — уточните язык, уровень и цель, и я сужу выбор.";
  const list = res.results.map((r, i) => `${i + 1}. **${r.title}** — ${r.price}, ★ ${r.rating}`).join("\n");
  return finish(`${intro}\n\n${list}\n\nМой выбор — **${top.title}**: ${top.pros.charAt(0).toLowerCase()}${top.pros.slice(1)}${intent.language ? `\n\nКаталог на странице я отфильтровал по языку «${LANGUAGE_INFO[intent.language].label.toLowerCase()}».` : ""}${NEXT}`, ctx, st, "local");
}
