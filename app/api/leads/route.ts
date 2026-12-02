import { db } from "@/lib/db";
import { fail, json, parseBody, rateLimit } from "@/lib/api";
import { leadInput } from "@/lib/schemas";
import { notifyLead } from "@/lib/notify";

export const dynamic = "force-dynamic";

/** POST /api/leads — public enrollment form. Rate-limited, honeypot-protected. */
export async function POST(req: Request) {
  const limited = rateLimit(req, 5);
  if (limited) return limited;
  const body = await parseBody(req, leadInput);
  if ("error" in body) return body.error;
  const { website, ...data } = body.data;
  if (website) return json({ ok: true }); // bot filled the honeypot: pretend success, store nothing

  const item = await db.getItem(data.item_id);
  if (!item) return fail(404, "Курс не найден");
  const lead = await db.createLead({ ...data, item_title: item.title });
  await notifyLead(lead);
  return json({ ok: true, id: lead.id }, 201);
}
