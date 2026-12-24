import type { Tx } from "../db/client";
import { spawns } from "../db/schema";
import { spawnState, type SpawnDef } from "../../../shared/src/index";
import { and, eq } from "drizzle-orm";

export async function takeSpawn(
  tx: Tx,
  playerId: number,
  locationId: string,
  def: SpawnDef,
  now: number,
): Promise<boolean> {
  const [row] = await tx
    .select()
    .from(spawns)
    .where(
      and(
        eq(spawns.playerId, playerId),
        eq(spawns.locationId, locationId),
        eq(spawns.enemyId, def.enemyId),
      ),
    );

  const state = spawnState(def, row ? { left: row.remaining, updatedAt: row.updatedAt } : undefined, now);

  if (state.left === 0) {
    return false;
  }

  const newLeft = state.left - 1;

  await tx
    .insert(spawns)
    .values({
      playerId,
      locationId,
      enemyId: def.enemyId,
      remaining: newLeft,
      updatedAt: state.updatedAt,
    })
    .onConflictDoUpdate({
      target: [spawns.playerId, spawns.locationId, spawns.enemyId],
      set: { remaining: newLeft, updatedAt: state.updatedAt },
    });

  return true;
}