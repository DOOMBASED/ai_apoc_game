import { authedProcedure } from "../trpc";
import { db } from "../db/client";
import { settleIdle } from "../game/idle";
import { settleInPlace } from "../game/ready";
import { loadFight, saveFight } from "../game/fightstate";
import { nextFight } from "../game/fight";
import { settleWin, settleLoss, settleFlee } from "../game/settle";
import { loadCounts } from "../game/progress";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getItem, healAmount, getLocation, getEnemy, isCleared } from "../../../shared/src/index";
import type { ItemStack } from "../../../shared/src/index";
import { takeItem } from "../game/grants";
import { currentHp, saveHp } from "../game/hp";
import { takeSpawn } from "../game/spawns";
import { activeActions, fights } from "../db/schema";
import { eq } from "drizzle-orm";

function newRolls() {
  return { player: 0.5 + Math.random(), enemy: 0.5 + Math.random(), crit: Math.random(), flee: Math.random() };
}

export const combatProcedures = {
  startFight: authedProcedure
    .input(z.object({ enemyId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const playerId = ctx.player.id;
      return db.transaction(async (tx) => {
        const { report, player } = await settleInPlace(tx, playerId);
        const [active] = await tx
          .select()
          .from(activeActions)
          .where(eq(activeActions.playerId, playerId));
        if (active) throw new TRPCError({ code: "BAD_REQUEST", message: "Stop what you are doing first" });

        const now = Date.now();

        const location = getLocation(player.locationId);
        const spawns = location?.spawns;
        const spawnDef = spawns?.find((s) => s.enemyId === input.enemyId);
        const enemy = getEnemy(input.enemyId);
        if (!spawnDef || !enemy)
          throw new TRPCError({ code: "BAD_REQUEST", message: "There is no such enemy here" });

        const counts = await loadCounts(tx, playerId);
        const bossId = location?.bossId;
        if (!isCleared(player.locationId, counts) && bossId && input.enemyId !== bossId)
          throw new TRPCError({ code: "BAD_REQUEST", message: "Something bigger is in the way" });

        if (!(await takeSpawn(tx, playerId, player.locationId, spawnDef, now)))
          throw new TRPCError({ code: "BAD_REQUEST", message: "None left right now" });

        const hp = await currentHp(tx, playerId, now);
        await saveHp(tx, playerId, hp, now);

        await tx.insert(fights).values({ playerId, enemyId: input.enemyId, enemyHp: enemy.hp });

        return { report };
      });
    }),

  attack: authedProcedure.mutation(async ({ ctx }) => {
    const playerId = ctx.player.id;
    return db.transaction(async (tx) => {
      await settleIdle(tx, playerId, Date.now());
      const fight = await loadFight(tx, playerId);
      const result = nextFight(fight.input, { type: "attack" }, newRolls());
      await saveFight(tx, playerId, { playerHp: result.playerHp, enemyHp: result.enemyHp });
      let achievements: string[] = [];
      let loot: ItemStack[] = [];
      let xp: Record<string, number> = {};
      if (result.outcome === "won") {
        const win = await settleWin(tx, playerId, fight.enemyId);
        achievements = win.achievements;
        loot = win.loot;
        xp = win.xp;
      } else if (result.outcome === "lost") {
        await settleLoss(tx, playerId);
      }
      return { ...result, achievements, loot, xp };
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
