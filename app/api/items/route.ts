import { db } from "@/lib/db";
import { fail, isAdmin, json, parseBody } from "@/lib/api";
import { filtersQuery, itemInput } from "@/lib/schemas";

export const dynamic = "force-dynamic";

/** GET /api/items?language=en&category=tutor&level=B1-B2&goal=work&maxPrice=8000&q=ielts&sort=rating */
export async function GET(req: Request) {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const r = filtersQuery.safeParse(params);
  if (!r.success) return fail(422, "Invalid filters", r.error.flatten());
  const items = await db.listItems(r.data);
  return json({ items, total: items.length });
}

/** POST /api/items  (header x-admin-token) */
export async function POST(req: Request) {
  if (!isAdmin(req)) return fail(401, "Unauthorized");
  const body = await parseBody(req, itemInput);
  if ("error" in body) return body.error;
  return json({ item: await db.createItem(body.data) }, 201);
}
