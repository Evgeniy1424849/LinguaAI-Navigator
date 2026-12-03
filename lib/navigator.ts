import { formatNum } from "./utils";
import type { Category, Goal, Item, Level, Recommendation } from "./types";
import { LANGUAGE_CODES, LANGUAGE_INFO, type Language } from "./languages";
import { CATEGORY_LABEL, GOAL_LABEL, LANGUAGE_META } from "./types";

/** Structured intent extracted from a free-form query. */
export interface Intent {
  language?: Language;
  level?: Level;
  goals: Goal[];
  category?: Category;
  budget?: number;
  budgetUnit?: "lesson" | "month" | "course";
  native?: boolean;
}

const has = (s: string, ...needles: (string | RegExp)[]) =>
  needles.some((n) => (typeof n === "string" ? s.includes(n) : n.test(s)));

/** Rule-based intent parser: works offline, in RU/EN/ES/FR keywords. */
export function parseIntent(raw: string): Intent {
  const s = raw.toLowerCase().replace(/ё/g, "е");
  const intent: Intent = { goals: [] };

  // Language: first registry entry whose keyword starts a word ("араб" must not match "заработать").
  const wordStart = (kw: string) => new RegExp(`(^|[^a-zа-яё0-9ʻ])${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u");
  for (const code of LANGUAGE_CODES) {
    if (LANGUAGE_INFO[code].keywords.some((kw) => wordStart(kw).test(s))) { intent.language = code; break; }
  }

  if (has(s, "с нуля", "нул", "начина", "beginner", /\ba[12]\b/, "базов")) intent.level = "A1-A2";
  else if (has(s, /\bc[12]\b/, "продвинут", "advanced", "свободн")) intent.level = "C1-C2";
  else if (has(s, /\bb[12]\b/, "средн", "intermediate")) intent.level = "B1-B2";

  const goalRules: [Goal, (string | RegExp)[]][] = [
    ["work", ["it", "айти", "работ", "собесед", "совещан", "митинг", "созвон", "бизнес", "карьер", "business"]],
    ["relocation", ["переезд", "релокац", "эмигр", "иммигр", "канад", "переех", "жить в", "relocat"]],
    ["exams", ["ielts", "toefl", "dele", "delf", "dalf", "tcf", "экзамен", "сертификат", "сдать", "сдач"]],
    ["speaking", ["говор", "разговор", "барьер", "боюсь", "speaking", "произнош", "общен"]],
    ["travel", ["путешеств", "поездк", "туризм", "отпуск", "travel", "поехать"]],
    ["kids", ["ребен", "ребён", "подрост", "сын", "дочь", "дочер", "школьник", "детей", "teen"]],
  ];
  for (const [goal, words] of goalRules) if (has(s, ...words)) intent.goals.push(goal);

  if (has(s, "репетитор", "преподавател", "индивидуальн", "tutor", "1-на-1", "один на один")) intent.category = "tutor";
  else if (has(s, "клуб", "club")) intent.category = "club";
  else if (has(s, "интенсив", "буткемп", "bootcamp")) intent.category = "exam_prep";
  else if (has(s, "школ", "групп", "school")) intent.category = "school";

  if (has(s, "носител", "native")) intent.native = true;

  // budget: "до 5000", "5 000 тг", "5к", "5k"
  const m =
    s.match(/(?:до|не дороже|бюджет[а-я]*|max|макс[а-я]*|under)\s*(\d[\d\s]*)\s*(к|k|тыс)?/) ||
    s.match(/(\d[\d\s]{2,})\s*(тенге|тг|₸|kzt)/) ||
    s.match(/(\d+)\s*(к|k|тыс)\b/);
  if (m) {
    let n = parseInt(m[1].replace(/\s/g, ""), 10);
    if (m[2] && /^(к|k|тыс)/.test(m[2])) n *= 1000;
    if (n > 0) {
      intent.budget = n;
      intent.budgetUnit = has(s, "мес", "month") ? "month" : has(s, "курс", "course") ? "course" : "lesson";
    }
  }
  return intent;
}

export function describeIntent(i: Intent): string[] {
  const chips: string[] = [];
  if (i.language) chips.push(LANGUAGE_META[i.language].label);
  if (i.level) chips.push(`Уровень ${i.level}`);
  i.goals.forEach((g) => chips.push(GOAL_LABEL[g]));
  if (i.category) chips.push(CATEGORY_LABEL[i.category]);
  if (i.native) chips.push("Носитель");
  if (i.budget) chips.push(`до ${formatNum(i.budget)} ₸`);
  return chips;
}

/** Scores every item against the intent and returns the best matches with human-readable reasons. */
export function rank(items: Item[], intent: Intent, limit = 3): Recommendation[] {
  const pool = intent.language ? items.filter((i) => i.language === intent.language) : items;

  return pool
    .map((item) => {
      let score = item.rating * 4 + Math.log10(item.reviews_count + 1) * 2;
      const why: string[] = [];

      if (intent.level) {
        if (item.level === intent.level) { score += 18; why.push(`уровень ${item.level}`); }
        else if (item.level === "All") { score += 10; why.push("подходит для любого уровня"); }
        else score -= 25;
      }
      for (const g of intent.goals) {
        if (item.goals.includes(g)) { score += 14; why.push(GOAL_LABEL[g].toLowerCase()); }
      }
      if (intent.goals.length && !intent.goals.some((g) => item.goals.includes(g))) score -= 15;

      if (intent.category) {
        if (item.category === intent.category) { score += 12; why.push(CATEGORY_LABEL[item.category].toLowerCase()); }
        else score -= 6;
      }
      if (intent.native && item.tags.some((t) => /носител/i.test(t))) { score += 10; why.push("носитель языка"); }

      if (intent.budget) {
        if (item.price_unit === intent.budgetUnit) {
          if (item.price <= intent.budget) { score += 10; why.push("в рамках бюджета"); }
          else score -= 40 + ((item.price - intent.budget) / intent.budget) * 20;
        } else score -= 12;
      }

      const reason = why.length
        ? `Совпадает: ${[...new Set(why)].slice(0, 4).join(", ")}. Рейтинг ${item.rating} (${item.reviews_count} отзывов).`
        : `Высокий рейтинг ${item.rating} и ${item.reviews_count} отзывов.`;
      return { item, score: Math.round(score * 10) / 10, reason };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Composes a consultant-style answer without an LLM. */
export function localAnswer(question: string, items: Item[]): { answer: string; ids: string[] } {
  const intent = parseIntent(question);
  const recs = rank(items, intent, 3);
  const facets = describeIntent(intent);

  const intro = facets.length
    ? `Понял ваш запрос: ${facets.join(" · ")}.`
    : "Уточните язык, уровень и цель — так подбор будет точнее. А пока вот лучшие варианты по рейтингу.";

  let advice = "";
  if (intent.goals.includes("speaking") && intent.goals.includes("work"))
    advice = "Чтобы перестать бояться говорить на совещаниях, лучше всего работает связка: индивидуальный преподаватель с симуляциями рабочих созвонов + разговорный клуб 1 раз в неделю для привычки.";
  else if (intent.goals.includes("exams"))
    advice = "Для экзамена важны пробные тесты в реальном формате и проверка письменной части экспертом — смотрите на это в первую очередь.";
  else if (intent.goals.includes("relocation"))
    advice = "Для релокации полезно совмещать бытовые сценарии (аренда, банк, врачи) с подготовкой к языковому сертификату, если он нужен для визы.";
  else if (intent.level === "A1-A2")
    advice = "С нуля комфортнее начинать с преподавателем, который может объяснить грамматику на русском, а разговорную практику с носителем подключить через 1–2 месяца.";
  else if (intent.goals.includes("speaking"))
    advice = "Для разговорного навыка главное — регулярность: 2–3 короткие практики в неделю дают больше, чем одно длинное занятие.";

  const list = recs
    .map((r, i) => `${i + 1}. **${r.item.title}** — ${formatNum(r.item.price)} ₸. ${r.reason}\n   💡 ${r.item.ai_summary.pros}`)
    .join("\n");

  return {
    answer: [intro, advice, "Рекомендую:", list].filter(Boolean).join("\n\n"),
    ids: recs.map((r) => r.item.id),
  };
}

export function localSummary(description: string, tags: string[]): { pros: string; cons: string } {
  const pros = tags.length ? `Сильные стороны: ${tags.slice(0, 3).join(", ").toLowerCase()}.` : "Подробная программа.";
  const cons = /интенсив|плотн|10\+/i.test(description)
    ? "Высокая нагрузка, нужен запас времени."
    : "Уточните расписание и наличие мест перед записью.";
  return { pros, cons };
}

/** Narrows the catalog by the segmented control above the search bar. */
export function scopeItems(items: Item[], scope: "all" | "tutor" | "course" | "club" = "all"): Item[] {
  if (scope === "tutor") return items.filter((i) => i.category === "tutor");
  if (scope === "course") return items.filter((i) => i.category === "school" || i.category === "exam_prep");
  if (scope === "club") return items.filter((i) => i.category === "club");
  return items;
}
