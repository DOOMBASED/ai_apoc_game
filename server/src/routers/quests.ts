import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { acceptProblem, dayKey, getNpc, getQuest, liveQuests } from "../../../shared/src/index";
import { db } from "../db/client";
import { loadQuests } from "../game/progress";
import { settleInPlace, settleOutsideFight } from "../game/ready";
import { playerQuests } from "../db/schema";
import { authedProcedure } from "../trpc";

const reject = (message: string) => new TRPCError({ code: "BAD_REQUEST", message });

export const questProcedures = {
  acceptQuest: authedProcedure
    .input(z.object({ questId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const quest = getQuest(input.questId);
      if (!quest) throw reject("Unknown quest");

      return db.transaction(async (tx) => {
        const playerId = ctx.player.id;
        const { report, player } = await settleInPlace(tx, playerId);
        const npc = getNpc(quest.npcId);
        if (!npc || player.locationId !== npc.locationId) throw reject("They are not here");

        const rows = await loadQuests(tx, playerId);
        const today = dayKey(Date.now());
        const msg = acceptProblem(input.questId, rows, today);
        if (msg) throw reject(msg);

        const live = liveQuests(rows, today);
        const existing = live.find((r) => r.questId === input.questId);

        if (existing && existing.status === "dropped") {
          await tx
            .update(playerQuests)
            .set({ status: "active", progress: existing.progress })
            .where(and(eq(playerQuests.playerId, playerId), eq(playerQuests.questId, input.questId)));
        } else {
          const progress: number[] = new Array(quest.goals.length).fill(0);
          const day = quest.daily ? today : null;
          await tx
            .insert(playerQuests)
            .values({ playerId, questId: input.questId, status: "active", progress, day })
            .onConflictDoUpdate({
              target: [playerQuests.playerId, playerQuests.questId],
              set: { status: "active", progress, day },
            });
        }

        return { report };
      });
    }),

  dropQuest: authedProcedure
    .input(z.object({ questId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return db.transaction(async (tx) => {
        const playerId = ctx.player.id;
        const report = await settleOutsideFight(tx, playerId);

        const rows = await loadQuests(tx, playerId);
        const today = dayKey(Date.now());
        const live = liveQuests(rows, today);
        const quest = live.find((r) => r.questId === input.questId);

        if (!quest || quest.status !== "active") throw reject("That quest is not active");

        await tx
          .update(playerQuests)
          .set({ status: "dropped", progress: quest.progress })
          .where(and(eq(playerQuests.playerId, playerId), eq(playerQuests.questId, input.questId)));

        return { report };
      });
    }),
};