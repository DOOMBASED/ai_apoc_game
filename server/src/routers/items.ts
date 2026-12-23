import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getItem, heal, healAmount, maxHp } from "../../../shared/src/index";
import { db } from "../db/client";
import { activeActions, fights, players } from "../db/schema";
import { skillLevel, takeItem } from "../game/grants";
import { currentHp, saveHp } from "../game/hp";
import { settleIdle } from "../game/idle";
import { authedProcedure } from "../trpc";

const reject = (message: string) => new TRPCError({ code: "BAD_REQUEST", message });

// Uses one item outside combat. Healing is the only effect for now; add new effects here.
export const itemProcedures = {
  useItem: authedProcedure
    .input(z.object({ itemId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const playerId = ctx.player.id;
      const baseHeal = getItem(input.itemId)?.heal;
      if (!baseHeal) throw reject("You cannot use that");
      return db.transaction(async (tx) => {
        const now = Date.now();
        const report = await settleIdle(tx, playerId, now);
        const [fight] = await tx.select().from(fights).where(eq(fights.playerId, playerId));
        if (fight) throw reject("You are in a fight");
        const [active] = await tx.select().from(activeActions).where(eq(activeActions.playerId, playerId));
        if (active?.actionId === "rest") throw reject("You are resting");
        const [player] = await tx.select().from(players).where(eq(players.id, playerId));
        if (!player) throw new TRPCError({ code: "NOT_FOUND" });
        const max = maxHp(await skillLevel(tx, playerId, "health"), player.attributes.resilience ?? 10);
        const hp = await currentHp(tx, playerId, now);
        if (hp >= max) throw reject("Already at full hp");
        if (!(await takeItem(tx, playerId, input.itemId, 1))) throw reject("You have none left");
        const newHp = heal(hp, max, healAmount(baseHeal, player.attributes.intellect ?? 10));
        await saveHp(tx, playerId, newHp, now);
        return { healed: newHp - hp, report };
      });
    }),
};
