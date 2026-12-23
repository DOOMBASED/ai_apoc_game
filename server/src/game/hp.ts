import { eq } from "drizzle-orm";
import type { Tx } from "../db/client";
import { fights, players } from "../db/schema";
import { skillLevel } from "./grants";
import { maxHp, regenHp } from "../../../shared/src/index";

export async function currentHp(tx: Tx, playerId: number, now: number): Promise<number> {
  const [player] = await tx.select().from(players).where(eq(players.id, playerId));
  if (!player) return 0;
  const [fight] = await tx.select().from(fights).where(eq(fights.playerId, playerId));
  if (fight) return player.hp;
  const healthLevel = await skillLevel(tx, playerId, "health");
  const resilience = player.attributes.resilience ?? 10;
  const hpMax = maxHp(healthLevel, resilience);
  return regenHp(player.hp, hpMax, now - player.hpUpdatedAt);
}

export async function saveHp(tx: Tx, playerId: number, hp: number, now: number): Promise<void> {
  await tx.update(players).set({ hp, hpUpdatedAt: now }).where(eq(players.id, playerId));
}
