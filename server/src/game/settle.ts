import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import type { ItemStack } from "../../../shared/src/index";
import {
  FLEE_DELAY_MS,
  getEnemy,
  getLootTable,
  rollLoot,
  START_LOCATION,
  XP_DEFENCE_SHARE,
  XP_HEALTH_SHARE,
} from "../../../shared/src/index";
import type { Tx } from "../db/client";
import { activeActions, fights, players } from "../db/schema";
import { saveHp } from "./hp";
import { addXp, addItem } from "./grants";
import { advanceTrip } from "./tripflow";
import { dropStash } from "./stash";
import { recordEvents } from "./progress";

export async function settleWin(tx: Tx, playerId: number, enemyId: string): Promise<{ achievements: string[]; loot: ItemStack[]; xp: Record<string, number> }> {
  const enemy = getEnemy(enemyId);
  if (!enemy) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `Enemy "${enemyId}" not found` });
  }
  const table = getLootTable(enemy.lootTable);
  if (!table) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `Loot table "${enemy.lootTable}" not found` });
  }

  await tx.delete(fights).where(eq(fights.playerId, playerId));

  const [playerRow] = await tx.select().from(players).where(eq(players.id, playerId));
  await saveHp(tx, playerId, playerRow.hp, Date.now());

  const drops = rollLoot(table, table.map(() => [Math.random(), Math.random()]));
  for (const drop of drops) {
    await addItem(tx, playerId, drop.itemId, drop.qty);
  }

  const xpAttack = enemy.hp;
  const xpStrength = enemy.hp;
  const xpDefence = Math.ceil(enemy.hp * XP_DEFENCE_SHARE);
  const xpHealth = Math.ceil(enemy.hp * XP_HEALTH_SHARE);

  await addXp(tx, playerId, "attack", xpAttack);
  await addXp(tx, playerId, "strength", xpStrength);
  await addXp(tx, playerId, "defence", xpDefence);
  await addXp(tx, playerId, "health", xpHealth);

  const achievements = await recordEvents(tx, playerId, [{ kind: "defeat", id: enemyId, qty: 1 }], Date.now());

  const [action] = await tx.select().from(activeActions).where(eq(activeActions.playerId, playerId));
  if (action && action.trip) {
    await advanceTrip(tx, playerId, action.trip, 0);
  }

  return { achievements, loot: drops, xp: { attack: xpAttack, strength: xpStrength, defence: xpDefence, health: xpHealth } };
}

export async function settleFlee(tx: Tx, playerId: number): Promise<void> {
  await tx.delete(fights).where(eq(fights.playerId, playerId));

  const [playerRow] = await tx.select().from(players).where(eq(players.id, playerId));
  await saveHp(tx, playerId, playerRow.hp, Date.now());

  const [action] = await tx.select().from(activeActions).where(eq(activeActions.playerId, playerId));
  if (action && action.trip) {
    await advanceTrip(tx, playerId, action.trip, FLEE_DELAY_MS);
  }
}

export async function settleLoss(tx: Tx, playerId: number): Promise<void> {
  await dropStash(tx, playerId, Date.now());
  await tx.delete(fights).where(eq(fights.playerId, playerId));
  await tx.delete(activeActions).where(eq(activeActions.playerId, playerId));
  await saveHp(tx, playerId, 1, Date.now());
  await tx.update(players).set({ locationId: START_LOCATION }).where(eq(players.id, playerId));
}
