import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { emptyReport, getAction, isActionDone, maxHp, planCycles } from "../../../shared/src/index";
import type { ActionDef, GameEvent, IdleReport } from "../../../shared/src/index";
import type { Tx } from "../db/client";
import { activeActions, players } from "../db/schema";
import { addItem, addXp, inventoryMap, skillLevel, takeItem } from "./grants";
import { saveHp } from "./hp";
import { recordEvents } from "./progress";
import { finishLeg } from "./travel";
import type { ActiveRow } from "./travel";

// Brings one player up to date. Call it first in every transaction that reads or changes
// what a player is doing: it locks the player's row, so two requests cannot settle twice.
export async function settleIdle(tx: Tx, playerId: number, now: number): Promise<IdleReport> {
  const [player] = await tx.select().from(players).where(eq(players.id, playerId)).for("update");
  if (!player) throw new TRPCError({ code: "NOT_FOUND" });
  const report = emptyReport(player.lastSeenAt > 0 ? Math.max(0, now - player.lastSeenAt) : 0);
  const [active] = await tx.select().from(activeActions).where(eq(activeActions.playerId, playerId)).for("update");
  if (active) {
    const def = getAction(active.actionId);
    if (def) await settleCycles(tx, active, def, player.lastSeenAt, now, report);
    else if (active.actionId === "travel") await settleTravel(tx, active, now, report);
    else if (active.actionId === "rest" && isActionDone(active.endsAt, now)) {
      const healthLevel = await skillLevel(tx, playerId, "health");
      const maxHpVal = maxHp(healthLevel, player.attributes.resilience ?? 10);
      await tx.delete(activeActions).where(eq(activeActions.playerId, playerId));
      await saveHp(tx, playerId, maxHpVal, now);
      report.event = "rested";
    }
  }
  await tx.update(players).set({ lastSeenAt: now }).where(eq(players.id, playerId));
  return report;
}

async function settleCycles(tx: Tx, active: ActiveRow, def: ActionDef, lastSeenAt: number, now: number, report: IdleReport) {
  const { playerId, startedAt } = active;
  const durationMs = active.endsAt - startedAt;
  const owned = await inventoryMap(tx, playerId);
  const affordable = def.inputs.reduce(
    (least, input) => Math.min(least, Math.floor((owned[input.itemId] ?? 0) / input.qty)),
    Number.MAX_SAFE_INTEGER,
  );
  const plan = planCycles({ startedAt, durationMs, now, lastSeenAt, affordable });
  if (plan.extraStarts > 0) {
    for (const input of def.inputs) {
      if (!(await takeItem(tx, playerId, input.itemId, input.qty * plan.extraStarts))) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      }
    }
  }
  if (plan.completed > 0) {
    report.cycles = plan.completed;
    report.xp[def.skill] = def.xp * plan.completed;
    await addXp(tx, playerId, def.skill, def.xp * plan.completed);
    for (const output of def.outputs) {
      report.items[output.itemId] = output.qty * plan.completed;
      await addItem(tx, playerId, output.itemId, output.qty * plan.completed);
    }
    const makeEvents: GameEvent[] = def.outputs.map((output) => ({
      kind: "make",
      id: output.itemId,
      qty: output.qty * plan.completed,
    }));
    report.achievements.push(...(await recordEvents(tx, playerId, makeEvents, now)));
  }
  report.stop = plan.stop;
  if (plan.running) {
    await tx
      .update(activeActions)
      .set({ startedAt: plan.running.startedAt, endsAt: plan.running.startedAt + durationMs })
      .where(eq(activeActions.playerId, playerId));
  } else {
    await tx.delete(activeActions).where(eq(activeActions.playerId, playerId));
  }
}

// A trip waits at an encounter until the player chooses, so at most one leg ends here.
async function settleTravel(tx: Tx, active: ActiveRow, now: number, report: IdleReport) {
  if (active.trip?.pending || !isActionDone(active.endsAt, now)) return;
  const result = await finishLeg(tx, active.playerId, active);
  if (result.done === "travel") {
    report.event = "arrived";
    report.placeId = active.targetId;
    if (active.targetId != null) {
      report.achievements.push(
        ...(await recordEvents(tx, active.playerId, [{ kind: "reach", id: active.targetId, qty: 1 }], now)),
      );
    }
  } else if (result.done === "fight") {
    report.event = "fight";
    report.encounterId = active.trip!.legs[active.trip!.leg].encounterId;
  } else {
    report.event = "encounter";
    report.encounterId = active.trip!.legs[active.trip!.leg].encounterId;
  }
}
