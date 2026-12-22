import { authedProcedure } from "../trpc";
import { db } from "../db/client";
import { settleIdle } from "../game/idle";
import { loadFight, saveFight } from "../game/fightstate";
import { nextFight } from "../game/fight";
import { settleWin, settleLoss, settleFlee } from "../game/settle";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getItem, healAmount } from "../../../shared/src/index";
import { takeItem } from "../game/grants";

function newRolls() {
  return { player: 0.5 + Math.random(), enemy: 0.5 + Math.random(), crit: Math.random(), flee: Math.random() };
}

export const combatProcedures = {
  attack: authedProcedure.mutation(async ({ ctx }) => {
    const playerId = ctx.player.id;
    return db.transaction(async (tx) => {
      await settleIdle(tx, playerId, Date.now());
      const fight = await loadFight(tx, playerId);
      const result = nextFight(fight.input, { type: "attack" }, newRolls());
      await saveFight(tx, playerId, { playerHp: result.playerHp, enemyHp: result.enemyHp });
      if (result.outcome === "won") await settleWin(tx, playerId, fight.enemyId);
      else if (result.outcome === "lost") await settleLoss(tx, playerId);
      return result;
    });
  }),

  flee: authedProcedure.mutation(async ({ ctx }) => {
    const playerId = ctx.player.id;
    return db.transaction(async (tx) => {
      await settleIdle(tx, playerId, Date.now());
      const fight = await loadFight(tx, playerId);
      const result = nextFight(fight.input, { type: "flee" }, newRolls());
      await saveFight(tx, playerId, { playerHp: result.playerHp, enemyHp: result.enemyHp });
      if (result.outcome === "fled") await settleFlee(tx, playerId);
      else if (result.outcome === "lost") await settleLoss(tx, playerId);
      return result;
    });
  }),

  eat: authedProcedure
    .input(z.object({ itemId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const playerId = ctx.player.id;
      const heal = getItem(input.itemId)?.heal;
      if (!heal) throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot eat that" });

      return db.transaction(async (tx) => {
        await settleIdle(tx, playerId, Date.now());
        const fight = await loadFight(tx, playerId);
        if (!(await takeItem(tx, playerId, input.itemId, 1)))
          throw new TRPCError({ code: "BAD_REQUEST", message: "You have none left" });
        const result = nextFight(fight.input, { type: "eat", heal: healAmount(heal, fight.attributes.intellect ?? 10) }, newRolls());
        await saveFight(tx, playerId, { playerHp: result.playerHp, enemyHp: result.enemyHp });
        if (result.outcome === "lost") await settleLoss(tx, playerId);
        return result;
      });
    }),
};
