import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { inboxOwner } from "@/db/schema";
import { getChatGPTUser } from "@/app/chatgpt-auth";

export async function isOwner() {
  const user = await getChatGPTUser();
  if (!user || !user.userId) return false;
  const db = getDb();
  const existing = await db.select().from(inboxOwner).where(eq(inboxOwner.slot, 1)).get();
  if (existing) return existing.userId === user.userId;
  if (!env.INBOX_OWNER_EMAIL || user.email.trim().toLowerCase() !== env.INBOX_OWNER_EMAIL.trim().toLowerCase()) return false;
  await db.insert(inboxOwner).values({ slot: 1, userId: user.userId }).onConflictDoNothing();
  const saved = await db.select().from(inboxOwner).where(eq(inboxOwner.slot, 1)).get();
  return saved?.userId === user.userId;
}

