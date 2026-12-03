import { db } from "@/lib/db";
import { fail, json, parseBody, rateLimit } from "@/lib/api";
import { leadInput } from "@/lib/schemas";
import { notifyLead } from "@/lib/notify";

export const dynamic = "force-dynamic";

/** POST /api/leads — public forms: enrollment, support ticket, partner application. Rate-limited, honeypot-protected. */
export async function POST(req: Request) {
  const limited = rateLimit(req, 5);
  if (limited) return limited;
  const body = await parseBody(req, leadInput);
  if ("error" in body) return body.error;
  const { website, ...data } = body.data;
  if (website) return json({ ok: true }); // bot filled the honeypot: pretend success, store nothing

  let item_title: string;
  if (data.kind === "enroll") {
    const item = data.item_id ? await db.getItem(data.item_id) : null;
    if (!item) return fail(404, "Курс не найден");
    item_title = item.title;
  } else {
    if (data.message.trim().length < 5) return fail(422, data.kind === "support" ? "Опишите вопрос" : "Расскажите о себе или школе");
    item_title = data.kind === "support" ? "Обращение в поддержку" : "Заявка на размещение";
  }
  const lead = await db.createLead({ ...data, item_title });
  await notifyLead(lead);
  return json({ ok: true, id: lead.id }, 201);
}
