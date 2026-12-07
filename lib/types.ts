import { FEATURED_LANGUAGES, LANGUAGE_CODES, LANGUAGE_INFO, type Language } from "./languages";
export { FEATURED_LANGUAGES, LANGUAGE_INFO, type Language };
export const LANGUAGES = LANGUAGE_CODES;
export const CATEGORIES = ["tutor", "school", "club", "exam_prep"] as const;
export const LEVELS = ["A1-A2", "B1-B2", "C1-C2", "All"] as const;
export const GOALS = ["work", "relocation", "exams", "speaking", "travel", "kids"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Level = (typeof LEVELS)[number];
export type Goal = (typeof GOALS)[number];

export interface AiSummary {
  pros: string;
  cons: string;
}

export interface Item {
  id: string;
  slug: string; // URL-friendly, unique: /catalog/<slug>
  title: string;
  language: Language;
  category: Category;
  level: Level;
  goals: Goal[];
  price: number; // KZT
  price_unit: "lesson" | "month" | "course";
  description: string;
  ai_summary: AiSummary;
  tags: string[];
  rating: number;
  reviews_count: number;
  link: string;
  created_at: string;
}

export interface ItemFilters {
  language?: Language;
  category?: Category;
  level?: Level;
  goal?: Goal;
  maxPrice?: number;
  q?: string;
  sort?: "rating" | "price_asc" | "price_desc" | "new";
}

export interface AiChatLog {
  id: string;
  kind: "search" | "chat" | "support" | "agent";
  user_query: string;
  ai_response: string;
  item_ids: string[];
  engine: "openai" | "local";
  created_at: string;
}

export const LEAD_STATUSES = ["new", "contacted", "enrolled", "rejected"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  new: "Новая",
  contacted: "Связались",
  enrolled: "Записан",
  rejected: "Отказ",
};

export const LEAD_KINDS = ["enroll", "support", "partner"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];
export const LEAD_KIND_LABEL: Record<LeadKind, string> = { enroll: "Запись", support: "Поддержка", partner: "Партнёр" };

/** Request from a public form: enrollment ("Записаться"), a support ticket or a partner application. */
export interface Lead {
  id: string;
  kind?: LeadKind; // absent on records created before kinds existed → "enroll"
  item_id: string;
  item_title: string;
  name: string;
  contact: string; // phone, Telegram or email
  preferred_time: string;
  message: string;
  status: LeadStatus;
  created_at: string;
}

export interface Recommendation {
  item: Item;
  score: number;
  reason: string;
}

export const LANGUAGE_META = LANGUAGE_INFO;

export const CATEGORY_LABEL: Record<Category, string> = {
  tutor: "Репетитор",
  school: "Онлайн-школа",
  club: "Разговорный клуб",
  exam_prep: "Интенсив к экзамену",
};

export const GOAL_LABEL: Record<Goal, string> = {
  work: "Работа / IT",
  relocation: "Релокация",
  exams: "Экзамены",
  speaking: "Разговорный навык",
  travel: "Путешествия",
  kids: "Для подростков",
};

export const LEVEL_LABEL: Record<Level, string> = {
  "A1-A2": "A1–A2 · Beginner",
  "B1-B2": "B1–B2 · Intermediate",
  "C1-C2": "C1–C2 · Advanced",
  All: "Любой уровень",
};

export const PRICE_UNIT_LABEL: Record<Item["price_unit"], string> = {
  lesson: "/ урок",
  month: "/ мес",
  course: "/ курс",
};

/** URL segment for language landing pages: /learn/english */
export const LANGUAGE_SLUG = Object.fromEntries(LANGUAGES.map((l) => [l, LANGUAGE_INFO[l].slug])) as Record<Language, string>;
export const languageFromSlug = (slug: string) =>
  (Object.entries(LANGUAGE_SLUG).find(([, v]) => v === slug)?.[0] as Language | undefined) ?? null;

export const SITE_NAME = "LinguaAI Navigator";
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const CATEGORY_PLURAL: Record<Category, string> = {
  tutor: "Репетиторы",
  school: "Онлайн-школы",
  club: "Разговорные клубы",
  exam_prep: "Интенсивы к экзаменам",
};
