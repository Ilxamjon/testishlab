import { and, eq } from "drizzle-orm";
import { getDatabase, parents, telegramAccounts } from "@testishlab/database";
import type { VerifiedTelegramInitData } from "./telegram-init-data.js";

export type TelegramParent = {
  id: string;
  preferredLanguage: "kaa" | "uz" | "ru";
  status: "active" | "blocked";
};

export async function getOrCreateTelegramParent(identity: VerifiedTelegramInitData): Promise<TelegramParent> {
  const db = getDatabase();
  const telegramUserId = String(identity.user.id);
  const existing = await db.select({
    id: parents.id,
    preferredLanguage: parents.preferredLanguage,
    status: parents.status
  }).from(telegramAccounts)
    .innerJoin(parents, eq(telegramAccounts.parentId, parents.id))
    .where(eq(telegramAccounts.telegramUserId, telegramUserId)).limit(1);
  if (existing[0]) return existing[0];

  try {
    return await db.transaction(async (tx) => {
      const parentRows = await tx.insert(parents).values({ phoneNumber: null }).returning({
        id: parents.id, preferredLanguage: parents.preferredLanguage, status: parents.status
      });
      const parent = parentRows[0];
      if (!parent) throw new Error("Could not create parent account.");
      await tx.insert(telegramAccounts).values({
        parentId: parent.id,
        telegramUserId,
        username: identity.user.username ?? null,
        firstName: identity.user.first_name,
        lastName: identity.user.last_name ?? null
      });
      return parent;
    });
  } catch (error) {
    // A concurrent first login may win the unique Telegram ID constraint.
    const winner = await db.select({
      id: parents.id,
      preferredLanguage: parents.preferredLanguage,
      status: parents.status
    }).from(telegramAccounts)
      .innerJoin(parents, eq(telegramAccounts.parentId, parents.id))
      .where(eq(telegramAccounts.telegramUserId, telegramUserId)).limit(1);
    if (winner[0]) return winner[0];
    throw error;
  }
}
