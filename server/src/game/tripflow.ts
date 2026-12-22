import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import type { Tx } from "../db/client";
import { activeActions } from "../db/schema";
import type { TripState } from "../../../shared/src/index";

/** Advance the active trip to the next leg. Throws if there is no next leg. */
export async function advanceTrip(
  tx: Tx,
  playerId: number,
  trip: TripState,
  delayMs: number,
): Promise<void> {
  const nextIndex = trip.leg + 1;
  const nextLeg = trip.legs[nextIndex];
  if (!nextLeg) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  const now = Date.now();
  await tx
    .update(activeActions)
    .set({
      startedAt: now,
      endsAt: now + nextLeg.ms + delayMs,
      trip: { ...trip, leg: nextIndex, pending: null },
    })
    .where(eq(activeActions.playerId, playerId));
}
