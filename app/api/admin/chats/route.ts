import { db } from "@/lib/db";
import { fail, isAdmin, json } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!isAdmin(req)) return fail(401, "Unauthorized");
  return json({ chats: await db.listChats(100) });
}
