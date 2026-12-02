import { db } from "@/lib/db";
import { fail, isAdmin, json, parseBody } from "@/lib/api";
import { leadPatch } from "@/lib/schemas";
export const dynamic = "force-dynamic";
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!isAdmin(req)) return fail(401, "Unauthorized");
  const body = await parseBody(req, leadPatch);
  if ("error" in body) return body.error;
  const lead = await db.updateLead(params.id, body.data);
  return lead ? json({ lead }) : fail(404, "Not found");
}
