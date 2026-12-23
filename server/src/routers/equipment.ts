import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { EQUIP_SLOTS, slotOf } from "../../../shared/src/index";
import { db } from "../db/client";
import type { Tx } from "../db/client";
import { equipment, fights } from "../db/schema";
import { takeOff } from "../game/gear";
import { takeItem } from "../game/grants";
import { settleIdle } from "../game/idle";
import { authedProcedure } from "../trpc";

const reject = (message: string) => new TRPCError({ code: "BAD_REQUEST", message });

// Settles first, which also locks the player's row, then refuses a player who is in a fight.
async function settleOutsideFight(tx: Tx, playerId: number) {
  const report = await settleIdle(tx, playerId, Date.now());
  const [fight] = await tx.select().from(fights).where(eq(fights.playerId, playerId));
  if (fight) throw reject("Finish the fight first");
  return report;
}

export const equipmentProcedures = {
  equip: authedProcedure
    .input(z.object({ itemId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const playerId = ctx.player.id;
      const { itemId } = input;
      const slot = slotOf(itemId);
      if (!slot) throw reject("You cannot equip that");
      return db.transaction(async (tx) => {
        const report = await settleOutsideFight(tx, playerId);
        if (!(await takeItem(tx, playerId, itemId, 1))) throw reject("You have none left");
        await takeOff(tx, playerId, slot);
        await tx.insert(equipment).values({ playerId, slot, itemId });
        return { report };
      });
    }),

  unequip: authedProcedure
    .input(z.object({ slot: z.enum(EQUIP_SLOTS) }))
    .mutation(async ({ ctx, input }) => {
      const playerId = ctx.player.id;
      return db.transaction(async (tx) => {
        const report = await settleOutsideFight(tx, playerId);
        if (!(await takeOff(tx, playerId, input.slot))) throw reject("That slot is empty");
        return { report };
      });
    }),
};