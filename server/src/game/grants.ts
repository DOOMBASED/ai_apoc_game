import { and, eq, gte, sql } from "drizzle-orm";
import { levelForXp, type RewardDef } from "../../../shared/src/index";
import type { Tx } from "../db/client";
import { inventory, players, skills } from "../db/schema";

export async function addXp(tx: Tx, playerId: number, skill: string, xp: number): Promise<void> {
  await tx
    .insert(skills)
    .values({ playerId, skill, xp })
    .onConflictDoUpdate({
      target: [skills.playerId, skills.skill],
      set: { xp: sql`${skills.xp} + ${xp}` },
    });
}

export async function addItem(tx: Tx, playerId: number, itemId: string, qty: number): Promise<void> {
  await tx
    .insert(inventory)
    .values({ playerId, itemId, qty })
    .onConflictDoUpdate({
      target: [inventory.playerId, inventory.itemId],
      set: { qty: sql`${inventory.qty} + ${qty}` },
    });
}

// Removes items only if the player has enough. Returns false when they do not.
export async function takeItem(tx: Tx, playerId: number, itemId: string, qty: number): Promise<boolean> {
  const rows = await tx
    .update(inventory)
    .set({ qty: sql`${inventory.qty} - ${qty}` })
    .where(and(eq(inventory.playerId, playerId), eq(inventory.itemId, itemId), gte(inventory.qty, qty)))
    .returning({ itemId: inventory.itemId });
  return rows.length > 0;
}

// Returns false and changes nothing when the player has too few credits.
export async function takeCredits(tx: Tx, playerId: number, amount: number): Promise<boolean> {
  const rows = await tx
    .update(players)
    .set({ credits: sql`${players.credits} - ${amount}` })
    .where(and(eq(players.id, playerId), gte(players.credits, amount)))
    .returning({ id: players.id });
  return rows.length > 0;
}

export async function addCredits(tx: Tx, playerId: number, amount: number): Promise<void> {
  await tx
    .update(players)
    .set({ credits: sql`${players.credits} + ${amount}` })
    .where(eq(players.id, playerId));
}

export async function inventoryMap(tx: Tx, playerId: number): Promise<Record<string, number>> {
  const rows = await tx.select().from(inventory).where(eq(inventory.playerId, playerId));
  return Object.fromEntries(rows.map((r) => [r.itemId, r.qty]));
}

export async function skillXp(tx: Tx, playerId: number, skill: string): Promise<number> {
  const [row] = await tx
    .select()
    .from(skills)
    .where(and(eq(skills.playerId, playerId), eq(skills.skill, skill)));
  return row?.xp ?? 0;
}

// The level, not the xp. A skill the player never trained is level 1.
export async function skillLevel(tx: Tx, playerId: number, skill: string): Promise<number> {
  return levelForXp(await skillXp(tx, playerId, skill));
}

export async function giveReward(tx: Tx, playerId: number, reward: RewardDef): Promise<void> {
  if (reward.items) {
    for (const item of reward.items) {
      await addItem(tx, playerId, item.itemId, item.qty);
    }
  }
  if (reward.xp) {
    for (const xpEntry of reward.xp) {
      await addXp(tx, playerId, xpEntry.skill, xpEntry.amount);
    }
  }
  if (reward.credits != null) {
    await addCredits(tx, playerId, reward.credits);
  }
}
