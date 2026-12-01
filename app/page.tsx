import { db } from "@/lib/db";
import { HomeClient } from "@/components/home-client";

export const dynamic = "force-dynamic";

export default async function Home() {
  const items = await db.listItems();
  return <HomeClient items={items} />;
}
