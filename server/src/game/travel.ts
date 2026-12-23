import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { getEncounter, getLocation, getEnemy } from "../../../shared/src/index";
import type { Tx } from "../db/client";
import { activeActions, fights, players } from "../db/schema";
import { addXp } from "./grants";
import { currentHp, saveHp } from "./hp";

export type ActiveRow = typeof activeActions.$inferSelect;

async function arrive(tx: Tx, playerId: number, targetId: string): Promise<void> {
  const [row] = await tx.select().from(players).where(eq(players.id, playerId));
  const link = row ? getLocation(row.locationId)?.links.find((l) => l.to === targetId) : undefined;
  if (!link) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  await tx.delete(activeActions).where(eq(activeActions.playerId, playerId));
  await tx.update(players).set({ locationId: targetId }).where(eq(players.id, playerId));
  await addXp(tx, playerId, "traversal", link.xp);
  await addXp(tx, playerId, "wayfinding", Math.ceil(link.xp / 2));
}

// A leg ended: show its encounter, or arrive if it was the last leg.
export async function finishLeg(tx: Tx, playerId: number, active: ActiveRow) {
  const trip = active.trip;
  const leg = trip?.legs[trip.leg];
  if (!trip || !leg || !active.targetId || trip.pending) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  if (leg.encounterId) {
    const encounter = getEncounter(leg.encounterId);
    const enemyId = encounter?.kind === "ambush" ? encounter.enemyId : undefined;
    const enemy = enemyId ? getEnemy(enemyId) : undefined;
    if (enemyId && enemy) {
      const now = Date.now();
      await saveHp(tx, playerId, await currentHp(tx, playerId, now), now);
      await tx.insert(fights).values({ playerId, enemyId, enemyHp: enemy.hp }).onConflictDoNothing();
    }
    await tx
      .update(activeActions)
      .set({ trip: { ...trip, pending: leg.encounterId } })
      .where(eq(activeActions.playerId, playerId));
    return enemy ? { done: "fight" as const } : { done: "encounter" as const };
  }
  await arrive(tx, playerId, active.targetId);
  return { done: "travel" as const };
}
