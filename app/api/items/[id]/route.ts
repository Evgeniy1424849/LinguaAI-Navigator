import { db } from "@/lib/db";
import { fail, isAdmin, json, parseBody } from "@/lib/api";
import { itemInput } from "@/lib/schemas";

export const dynamic = "force-dynamic";
type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  const item = await db.getItem(params.id);
  return item ? json({ item }) : fail(404, "Not found");
}

export async function PATCH(req: Request, { params }: Ctx) {
  if (!isAdmin(req)) return fail(401, "Unauthorized");
  const body = await parseBody(req, itemInput.partial());
  if ("error" in body) return body.error;
  const item = await db.updateItem(params.id, body.data);
  return item ? json({ item }) : fail(404, "Not found");
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!isAdmin(req)) return fail(401, "Unauthorized");
  return (await db.deleteItem(params.id)) ? json({ ok: true }) : fail(404, "Not found");
}
