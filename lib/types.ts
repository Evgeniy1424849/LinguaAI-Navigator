export const LANGUAGES = ["en", "es", "fr"] as const;
export const CATEGORIES = ["tutor", "school", "club", "exam_prep"] as const;
export const LEVELS = ["A1-A2", "B1-B2", "C1-C2", "All"] as const;
export const GOALS = ["work", "relocation", "exams", "speaking", "travel", "kids"] as const;

export type Language = (typeof LANGUAGES)[number];
export type Category = (typeof CATEGORIES)[number];
export type Level = (typeof LEVELS)[number];
export type Goal = (typeof GOALS)[number];

export interface AiSummary {
  pros: string;
  cons: string;
}

export interface Item {
  id: string;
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
  kind: "search" | "chat";
  user_query: string;
  ai_response: string;
  item_ids: string[];
  engine: "openai" | "local";
  created_at: string;
}

export interface Recommendation {
  item: Item;
  score: number;
  reason: string;
}

export const LANGUAGE_META: Record<Language, { label: string; native: string; flag: string; color: string }> = {
  en: { label: "Английский", native: "English", flag: "🇬🇧", color: "#6366f1" },
  es: { label: "Испанский", native: "Español", flag: "🇪🇸", color: "#f59e0b" },
  fr: { label: "Французский", native: "Français", flag: "🇫🇷", color: "#ec4899" },
};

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
