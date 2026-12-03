// Public contact details and legal entity. All values come from NEXT_PUBLIC_* env vars so they are
// configured per deployment; empty channels are simply hidden in the UI.
export const SITE = {
  company: process.env.NEXT_PUBLIC_COMPANY_NAME || "LinguaAI Navigator",
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "",
  telegram: (process.env.NEXT_PUBLIC_SUPPORT_TELEGRAM || "").replace(/^@/, ""),
  whatsapp: (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "").replace(/\D/g, ""),
  hours: "Пн–Пт 9:00–20:00, Сб 10:00–16:00 (время Астаны)",
  responseTime: "обычно отвечаем в течение 2 часов в рабочее время",
};

export const supportChannels = () =>
  [
    SITE.telegram && { id: "telegram", label: "Telegram", value: `@${SITE.telegram}`, href: `https://t.me/${SITE.telegram}` },
    SITE.whatsapp && { id: "whatsapp", label: "WhatsApp", value: `+${SITE.whatsapp}`, href: `https://wa.me/${SITE.whatsapp}` },
    SITE.email && { id: "email", label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
  ].filter(Boolean) as { id: string; label: string; value: string; href: string }[];

/** Opens the floating assistant on the "Поддержка" tab from anywhere on the page. */
export const openSupport = () => window.dispatchEvent(new Event("lingua:open-support"));
