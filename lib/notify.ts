import "server-only";
import type { Lead } from "./types";

/** Sends a new-lead message to Telegram when TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set. Never throws. */
export async function notifyLead(lead: Lead) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  const text = [
    { enroll: "🆕 Новая заявка", support: "🛟 Обращение в поддержку", partner: "🤝 Заявка партнёра" }[lead.kind ?? "enroll"] + " — LinguaAI Navigator",
    `📚 ${lead.item_title}`,
    `👤 ${lead.name}`,
    `📞 ${lead.contact}`,
    lead.preferred_time && `🕒 ${lead.preferred_time}`,
    lead.message && `💬 ${lead.message}`,
  ].filter(Boolean).join("\n");
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (e) {
    console.warn("[notify] telegram failed:", (e as Error).message);
  }
}
