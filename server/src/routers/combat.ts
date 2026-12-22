import { authedProcedure } from "../trpc";
import { db } from "../db/client";
import { settleIdle } from "../game/idle";
import { loadFight, saveFight } from "../game/fightstate";
import { nextFight } from "../game/fight";
import { settleWin, settleLoss } from "../game/settle";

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
};
