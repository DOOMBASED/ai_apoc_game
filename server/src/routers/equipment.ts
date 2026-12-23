import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { EQUIP_SLOTS, slotOf } from "../../../shared/src/index";
import { db } from "../db/client";
import { takeOff } from "../game/gear";
import { takeItem } from "../game/grants";
import { collectStashes } from "../game/stash";
import { settleOutsideFight, settleInPlace } from "../game/ready";
import { equipment } from "../db/schema";
import { authedProcedure } from "../trpc";

const reject = (message: string) => new TRPCError({ code: "BAD_REQUEST", message });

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

  // Picks up everything the player dropped at this location.
  recoverStash: authedProcedure.mutation(async ({ ctx }) => {
    const playerId = ctx.player.id;
    return db.transaction(async (tx) => {
      const { player, report } = await settleInPlace(tx, playerId);
      const items = await collectStashes(tx, playerId, player.locationId, Date.now());
      if (items.length === 0) throw reject("There is nothing of yours here");
      return { items, report };
    });
  }),
};
