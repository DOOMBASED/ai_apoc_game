import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, eq, gt } from "drizzle-orm";
import { z } from "zod";
import type { QuestRow } from "../../../shared/src/index";
import { START_LOCATION, STARTER_ITEMS, levelForXp, maxHp, validatePointBuy, dayKey, liveQuests, LOCATIONS, isUnlocked, isCleared, isDiscovered } from "../../../shared/src/index";
import { db } from "../db/client";
import { activeActions, equipment, fights, inventory, players, skills, spawns, stashes } from "../db/schema";
import { addItem } from "../game/grants";
import { currentHp } from "../game/hp";
import { loadAchievements, loadQuests, loadCounts } from "../game/progress";
import { settleIdle } from "../game/idle";
import { authedProcedure, publicProcedure } from "../trpc";

export const characterProcedures = {
  createCharacter: publicProcedure
    .input(
      z.object({
        name: z.string().min(3).max(20),
        attributes: z.record(z.string(), z.number().int()),
      }),
    )
    .mutation(async ({ input }) => {
      const problem = validatePointBuy(input.attributes);
      if (problem) throw new TRPCError({ code: "BAD_REQUEST", message: problem });
      const token = randomUUID();
      await db.transaction(async (tx) => {
        const rows = await tx
          .insert(players)
          .values({ name: input.name, token, locationId: START_LOCATION, attributes: input.attributes, hp: maxHp(1, input.attributes.resilience ?? 10) })
          .onConflictDoNothing()
          .returning({ id: players.id });
        const row = rows[0];
        if (!row) throw new TRPCError({ code: "CONFLICT", message: "Name taken" });
        for (const stack of STARTER_ITEMS) await addItem(tx, row.id, stack.itemId, stack.qty);
      });
      return { token };
    }),

  me: authedProcedure.query(async ({ ctx }) => {
    const id = ctx.player.id;
    const now = Date.now();
    const report = await db.transaction((tx) => settleIdle(tx, id, now));
    // Read again: settling can move the player.
    const [player] = await db.select().from(players).where(eq(players.id, id));
    if (!player) throw new TRPCError({ code: "NOT_FOUND" });
    const [questRows, counts] = await db.transaction(async (tx) => {
      const qr = await loadQuests(tx, id);
      const c = await loadCounts(tx, id);
      return [qr, c] as [QuestRow[], Record<string, number>];
    });
    const [skillRows, items, [active], [fightRow], worn, dropped, spawnRows] = await Promise.all([
      db.select().from(skills).where(eq(skills.playerId, id)),
      db.select().from(inventory).where(eq(inventory.playerId, id)),
      db.select().from(activeActions).where(eq(activeActions.playerId, id)),
      db.select().from(fights).where(eq(fights.playerId, id)),
      db.select().from(equipment).where(eq(equipment.playerId, id)),
      db.select().from(stashes).where(and(eq(stashes.playerId, id), gt(stashes.expiresAt, now))),
      db.select().from(spawns).where(eq(spawns.playerId, id)),
    ]);
    const unlocked = Object.keys(LOCATIONS).filter((id) => isUnlocked(id, questRows));
    const cleared = Object.keys(LOCATIONS).filter((id) => isCleared(id, counts));
    const discovered = Object.keys(LOCATIONS).filter((id) => isDiscovered(id, counts));
    return {
      name: player.name,
      serverNow: now,
      report,
      day: dayKey(now),
      quests: liveQuests(questRows, dayKey(now)),
      locationId: player.locationId,
      attributes: player.attributes,
      credits: player.credits,
      hp: await db.transaction((tx) => currentHp(tx, player.id, now)),
      achievements: await db.transaction((tx) => loadAchievements(tx, player.id)),
      maxHp: maxHp(levelForXp(skillRows.find((s) => s.skill === "health")?.xp ?? 0), player.attributes.resilience ?? 10),
      skills: skillRows.map((s) => ({ skill: s.skill, xp: s.xp, level: levelForXp(s.xp) })),
      inventory: items.filter((i) => i.qty > 0).map((i) => ({ itemId: i.itemId, qty: i.qty })),
      equipment: worn.map((w) => ({ slot: w.slot, itemId: w.itemId })),
      stashes: dropped.map((s) => ({ id: s.id, locationId: s.locationId, expiresAt: s.expiresAt })),
      fight: fightRow ? { enemyId: fightRow.enemyId, enemyHp: fightRow.enemyHp } : null,
      active: active
        ? {
            actionId: active.actionId,
            targetId: active.targetId,
            startedAt: active.startedAt,
            endsAt: active.endsAt,
            pending: active.trip?.pending ?? null,
            legMs: active.trip?.legs.map((l) => l.ms) ?? [],
            leg: active.trip?.leg ?? 0,
          }
        : null,
      spawns: spawnRows.map((s) => ({ locationId: s.locationId, enemyId: s.enemyId, left: s.remaining, updatedAt: s.updatedAt })),
      unlocked,
      cleared,
      discovered,
    };
  }),
};
