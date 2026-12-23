import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getNpc, sellPrice, buyPrice, MAX_TRADE_QTY } from "../../../shared/src/index";
import { db } from "../db/client";
import { takeItem, addCredits, takeCredits, addItem } from "../game/grants";
import { settleInPlace } from "../game/ready";
import { authedProcedure } from "../trpc";

const reject = (message: string) => new TRPCError({ code: "BAD_REQUEST", message });

export const shopProcedures = {
  sellItem: authedProcedure
    .input(
      z.object({
        npcId: z.string(),
        itemId: z.string(),
        qty: z.number().int().min(1).max(MAX_TRADE_QTY),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const npc = getNpc(input.npcId);
      if (!npc) throw reject("They do not buy that");
      const price = sellPrice(input.npcId, input.itemId);
      if (price === null) throw reject("They do not buy that");

      return db.transaction(async (tx) => {
        const playerId = ctx.player.id;
        const { report, player } = await settleInPlace(tx, playerId);
        if (player.locationId !== npc.locationId) throw reject("They are not here");
        if (!(await takeItem(tx, playerId, input.itemId, input.qty)))
          throw reject("You do not have that many");
        const total = price * input.qty;
        await addCredits(tx, playerId, total);
        return { total, report };
      });
    }),

  buyItem: authedProcedure
    .input(
      z.object({
        npcId: z.string(),
        itemId: z.string(),
        qty: z.number().int().min(1).max(MAX_TRADE_QTY),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const npc = getNpc(input.npcId);
      if (!npc) throw reject("They do not sell that");
      const price = buyPrice(input.npcId, input.itemId);
      if (price === null) throw reject("They do not sell that");

      return db.transaction(async (tx) => {
        const playerId = ctx.player.id;
        const { report, player } = await settleInPlace(tx, playerId);
        if (player.locationId !== npc.locationId) throw reject("They are not here");
        const total = price * input.qty;
        if (!(await takeCredits(tx, playerId, total))) throw reject("You cannot afford that");
        await addItem(tx, playerId, input.itemId, input.qty);
        return { total, report };
      });
    }),
};