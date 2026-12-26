import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import {
  gatherDurationMs,
  getAction,
  getLocation,
  getSkill,
  isCleared,
  isUnlocked,
  maxHp,
  meetsRequirements,
  planTrip,
  resolveChoice,
  restDurationMs,
  restedHp,
  routeTerrains,
} from "../../../shared/src/index";
import type { TripState } from "../../../shared/src/index";
import { db } from "../db/client";
import type { Tx } from "../db/client";
import { activeActions, encounterLog, fights, players } from "../db/schema";
import { addItem, addXp, inventoryMap, skillLevel, takeItem } from "../game/grants";
import { currentHp, saveHp } from "../game/hp";
import { loadCounts, loadQuests } from "../game/progress";
import { settleIdle } from "../game/idle";
import { advanceTrip } from "../game/tripflow";
import type { ActiveRow } from "../game/travel";
import { authedProcedure } from "../trpc";

interface NewActive {
  playerId: number;
  actionId: string;
  targetId: string | null;
  startedAt: number;
  endsAt: number;
  trip: TripState | null;
}

// ENCOUNTER_SCALE=0 turns travel encounters off (used by the browser test); 10 makes them almost certain.
function encounterScale(): number {
  const value = Number(process.env.ENCOUNTER_SCALE ?? "1");
  return Number.isFinite(value) && value >= 0 ? value : 1;
}

// The primary key allows one running action per player. Nothing can begin during a fight.
async function begin(tx: Tx, row: NewActive): Promise<void> {
  const [fightRow] = await tx.select().from(fights).where(eq(fights.playerId, row.playerId));
  if (fightRow) throw new TRPCError({ code: "BAD_REQUEST", message: "Finish the fight first" });
  const rows = await tx
    .insert(activeActions)
    .values(row)
    .onConflictDoNothing()
    .returning({ endsAt: activeActions.endsAt });
  if (rows.length === 0) throw new TRPCError({ code: "CONFLICT", message: "Already busy" });
}

// Settles first (which also locks the player's row), then reads the player again.
async function settled(tx: Tx, playerId: number) {
  const report = await settleIdle(tx, playerId, Date.now());
  const [player] = await tx.select().from(players).where(eq(players.id, playerId));
  if (!player) throw new TRPCError({ code: "NOT_FOUND" });
  return { report, player };
}

async function lockActive(tx: Tx, playerId: number): Promise<ActiveRow> {
  const [active] = await tx
    .select()
    .from(activeActions)
    .where(eq(activeActions.playerId, playerId))
    .for("update");
  if (!active) throw new TRPCError({ code: "BAD_REQUEST", message: "No active action" });
  return active;
}

export const actionProcedures = {
  startAction: authedProcedure
    .input(z.object({ actionId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const def = getAction(input.actionId);
      const skillDef = def ? getSkill(def.skill) : undefined;
      if (!def || !skillDef) throw new TRPCError({ code: "BAD_REQUEST", message: "Unknown action" });
      const playerId = ctx.player.id;
      return db.transaction(async (tx) => {
        const { report, player } = await settled(tx, playerId);
        const counts = await loadCounts(tx, playerId);
        if (!isCleared(player.locationId, counts)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "This place is not safe yet" });
        }
        const reason = meetsRequirements(def, {
          locationId: player.locationId,
          skillLevel: await skillLevel(tx, playerId, def.skill),
          inventory: await inventoryMap(tx, playerId),
        });
        if (reason) throw new TRPCError({ code: "BAD_REQUEST", message: reason });
        // Inputs are taken now. If begin() fails, the whole transaction rolls back.
        for (const input of def.inputs) {
          if (!(await takeItem(tx, playerId, input.itemId, input.qty))) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "Missing materials" });
          }
        }
        const score = player.attributes[skillDef.attribute] ?? 10;
        const now = Date.now();
        const endsAt = now + gatherDurationMs(def.baseMs, score);
        await begin(tx, { playerId, actionId: input.actionId, targetId: null, startedAt: now, endsAt, trip: null });
        return { endsAt, report };
      });
    }),

  rest: authedProcedure.mutation(async ({ ctx }) => {
    const playerId = ctx.player.id;
    return db.transaction(async (tx) => {
      const { report, player } = await settled(tx, playerId);
      if (getLocation(player.locationId)?.type !== "town") throw new TRPCError({ code: "BAD_REQUEST", message: "Must be in town" });
      const healthLevel = await skillLevel(tx, playerId, "health");
      const maxHpVal = maxHp(healthLevel, player.attributes.resilience ?? 10);
      const now = Date.now();
      const hp = await currentHp(tx, playerId, now);
      if (hp >= maxHpVal) throw new TRPCError({ code: "BAD_REQUEST", message: "Already at full hp" });
      await begin(tx, { playerId, actionId: "rest", targetId: null, startedAt: now, endsAt: now + restDurationMs(hp, maxHpVal), trip: null });
      return { report };
    });
  }),

  // The server plans the whole trip now, including every encounter. The client cannot reroll it.
  travel: authedProcedure
    .input(z.object({ toLocationId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const playerId = ctx.player.id;
      return db.transaction(async (tx) => {
        const { report, player } = await settled(tx, playerId);
        const here = getLocation(player.locationId);
        const there = getLocation(input.toLocationId);
        if (!here || !there || !here.links.some((l) => l.to === input.toLocationId)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "No route there" });
        }
        const rows = await loadQuests(tx, playerId);
        if (!isUnlocked(input.toLocationId, rows)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot go there yet" });
        }
        const seenRows = await tx.select().from(encounterLog).where(eq(encounterLog.playerId, playerId));
        const legs = planTrip({
          terrains: routeTerrains(here, there),
          rand: Math.random,
          traversalLevel: await skillLevel(tx, playerId, "traversal"),
          wayfindingLevel: await skillLevel(tx, playerId, "wayfinding"),
          perception: player.attributes.perception ?? 10,
          seen: new Set(seenRows.map((r) => r.encounterId)),
          allowAmbush: true,
          chanceScale: encounterScale(),
        });
        const first = legs[0];
        if (!first) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const now = Date.now();
        const trip: TripState = { legs, leg: 0, pending: null };
        await begin(tx, {
          playerId,
          actionId: "travel",
          targetId: input.toLocationId,
          startedAt: now,
          endsAt: now + first.ms,
          trip,
        });
        return { endsAt: now + first.ms, legs: legs.length, report };
      });
    }),

  // Ends a repeating action. The unfinished cycle's inputs are given back.
  stopAction: authedProcedure.mutation(async ({ ctx }) => {
    const playerId = ctx.player.id;
    return db.transaction(async (tx) => {
      const { report, player } = await settled(tx, playerId);
      const [active] = await tx.select().from(activeActions).where(eq(activeActions.playerId, playerId)).for("update");
      if (!active) return { report };
      if (active.actionId === "rest") {
        const now = Date.now();
        const healthLevel = await skillLevel(tx, playerId, "health");
        const maxHpVal = maxHp(healthLevel, player.attributes.resilience ?? 10);
        const rested = restedHp(maxHpVal, active.endsAt - now);
        const current = await currentHp(tx, playerId, now);
        if (rested > current) await saveHp(tx, playerId, rested, now);
        await tx.delete(activeActions).where(eq(activeActions.playerId, playerId));
        report.stop = "stopped";
        return { report };
      }
      const def = getAction(active.actionId);
      if (!def) throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot stop this action" });
      for (const stack of def.inputs) await addItem(tx, playerId, stack.itemId, stack.qty);
      await tx.delete(activeActions).where(eq(activeActions.playerId, playerId));
      report.stop = "stopped";
      return { report };
    });
  }),

  // Applies the player's choice for the encounter that is waiting, then starts the next leg.
  resolveEncounter: authedProcedure
    .input(z.object({ choiceId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const playerId = ctx.player.id;
      return db.transaction(async (tx) => {
        const { report } = await settled(tx, playerId);
        const [fightRow] = await tx.select().from(fights).where(eq(fights.playerId, playerId));
        if (fightRow) throw new TRPCError({ code: "BAD_REQUEST", message: "Finish the fight first" });
        const active = await lockActive(tx, playerId);
        const trip = active.trip;
        const encounterId = trip?.pending;
        if (!trip || !encounterId) throw new TRPCError({ code: "BAD_REQUEST", message: "No encounter waiting" });
        const result = resolveChoice(encounterId, input.choiceId, ctx.player.attributes, Math.random);
        if (!result) throw new TRPCError({ code: "BAD_REQUEST", message: "Unknown choice" });
        const { outcome } = result;
        for (const stack of outcome.items ?? []) await addItem(tx, playerId, stack.itemId, stack.qty);
        if (outcome.xp) await addXp(tx, playerId, outcome.xp.skill, outcome.xp.amount);
        await tx.insert(encounterLog).values({ playerId, encounterId }).onConflictDoNothing();

        await advanceTrip(tx, playerId, trip, outcome.delayMs ?? 0);
        return { encounterId, choiceId: input.choiceId, success: result.success, report };
      });
    }),
};
