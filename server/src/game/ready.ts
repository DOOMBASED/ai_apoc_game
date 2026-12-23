import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import type { Tx } from "../db/client";
import { activeActions, fights, players } from "../db/schema";
import { settleIdle } from "./idle";

const reject = (message: string) => new TRPCError({ code: "BAD_REQUEST", message });

// Settles first, which also locks the player's row, then refuses a player who is in a fight.
export async function settleOutsideFight(tx: Tx, playerId: number) {
  const report = await settleIdle(tx, playerId, Date.now());
  const [fight] = await tx.select().from(fights).where(eq(fights.playerId, playerId));
  if (fight) throw reject("Finish the fight first");
  return report;
}

// for things a player does at a place.
export async function settleInPlace(tx: Tx, playerId: number) {
  const report = await settleOutsideFight(tx, playerId);
  const [active] = await tx.select().from(activeActions).where(eq(activeActions.playerId, playerId));
  if (active?.actionId === "travel") throw reject("You are travelling");
  const [player] = await tx.select().from(players).where(eq(players.id, playerId));
  if (!player) throw new TRPCError({ code: "NOT_FOUND" });
  return { report, player };
}
