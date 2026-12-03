/**
 * Single source of truth for supported languages.
 * To add a language: append an entry here and (optionally) a flag in components/flag.tsx.
 */
export const LANGUAGE_CODES = [
  "en", "es", "fr", "de", "it", "pt", "zh", "ja", "ko", "ar",
  "tr", "ru", "kk", "uz", "hi", "pl", "nl", "uk", "sv", "el",
] as const;
export type Language = (typeof LANGUAGE_CODES)[number];

export interface LanguageInfo {
  label: string; // Russian name, nominative: "Немецкий"
  native: string; // endonym: "Deutsch"
  slug: string; // /learn/<slug>
  color: string;
  exams: string;
  /** lower-case stems the AI search recognizes in free text (RU / EN / native) */
  keywords: string[];
}

export const LANGUAGE_INFO: Record<Language, LanguageInfo> = {
  en: { label: "Английский", native: "English", slug: "english", color: "#6366f1", exams: "IELTS, TOEFL, Cambridge (KET, PET, CAE, CPE)", keywords: ["англ", "english", "ielts", "toefl", "inglés"] },
  es: { label: "Испанский", native: "Español", slug: "spanish", color: "#f59e0b", exams: "DELE (A1–C2), SIELE", keywords: ["испан", "spanish", "español", "espanol", "dele", "siele"] },
  fr: { label: "Французский", native: "Français", slug: "french", color: "#ec4899", exams: "DELF, DALF, TCF, TEF Canada", keywords: ["франц", "french", "français", "francais", "delf", "dalf", "tcf"] },
  de: { label: "Немецкий", native: "Deutsch", slug: "german", color: "#eab308", exams: "Goethe-Zertifikat, TestDaF, telc", keywords: ["немец", "german", "deutsch", "goethe", "testdaf"] },
  it: { label: "Итальянский", native: "Italiano", slug: "italian", color: "#22c55e", exams: "CILS, CELI, PLIDA", keywords: ["итальян", "italian", "italiano", "cils", "celi"] },
  pt: { label: "Португальский", native: "Português", slug: "portuguese", color: "#16a34a", exams: "CAPLE, CELPE-Bras", keywords: ["португал", "portuguese", "português", "portugues", "бразил", "celpe"] },
  zh: { label: "Китайский", native: "中文", slug: "chinese", color: "#ef4444", exams: "HSK (1–6), HSKK", keywords: ["китай", "chinese", "中文", "mandarin", "hsk", "путунхуа"] },
  ja: { label: "Японский", native: "日本語", slug: "japanese", color: "#f43f5e", exams: "JLPT (N5–N1)", keywords: ["япон", "japanese", "日本語", "jlpt", "нихонго"] },
  ko: { label: "Корейский", native: "한국어", slug: "korean", color: "#3b82f6", exams: "TOPIK I, TOPIK II", keywords: ["корей", "korean", "한국어", "topik", "k-pop", "кпоп"] },
  ar: { label: "Арабский", native: "العربية", slug: "arabic", color: "#10b981", exams: "ALPT, CIMA", keywords: ["араб", "arabic", "العربية", "коран"] },
  tr: { label: "Турецкий", native: "Türkçe", slug: "turkish", color: "#dc2626", exams: "TÖMER, YDS", keywords: ["турец", "turkish", "türkçe", "turkce", "tömer", "tomer"] },
  ru: { label: "Русский", native: "Русский", slug: "russian", color: "#2563eb", exams: "ТРКИ / TORFL", keywords: ["русский язык", "русскому языку", "русского языка", "russian", "трки", "torfl", "рки", "русский как иностранный"] },
  kk: { label: "Казахский", native: "Қазақ тілі", slug: "kazakh", color: "#0ea5e9", exams: "Казтест", keywords: ["казах", "kazakh", "қазақ", "казтест", "kaztest"] },
  uz: { label: "Узбекский", native: "Oʻzbekcha", slug: "uzbek", color: "#14b8a6", exams: "—", keywords: ["узбек", "uzbek", "oʻzbek", "ozbek"] },
  hi: { label: "Хинди", native: "हिन्दी", slug: "hindi", color: "#f97316", exams: "—", keywords: ["хинди", "hindi", "हिन्दी", "индийск"] },
  pl: { label: "Польский", native: "Polski", slug: "polish", color: "#e11d48", exams: "Państwowy egzamin (B1–C2)", keywords: ["польск", "polish", "polski", "карта поляка"] },
  nl: { label: "Нидерландский", native: "Nederlands", slug: "dutch", color: "#f97316", exams: "NT2, CNaVT", keywords: ["нидерланд", "голланд", "dutch", "nederlands", "nt2"] },
  uk: { label: "Украинский", native: "Українська", slug: "ukrainian", color: "#facc15", exams: "—", keywords: ["украин", "ukrainian", "українськ"] },
  sv: { label: "Шведский", native: "Svenska", slug: "swedish", color: "#0284c7", exams: "Swedex, TISUS", keywords: ["швед", "swedish", "svenska", "swedex"] },
  el: { label: "Греческий", native: "Ελληνικά", slug: "greek", color: "#0369a1", exams: "Πιστοποιητικό Ελληνομάθειας", keywords: ["греч", "greek", "ελληνικά"] },
};

/** Shown as 3D planets, header buttons and quick tabs. The rest live in the "all languages" picker. */
export const FEATURED_LANGUAGES: Language[] = ["en", "es", "fr", "de", "zh"];
