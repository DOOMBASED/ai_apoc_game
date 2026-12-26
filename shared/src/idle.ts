import type { ActionDef, ItemStack } from "./types";

// Cycles stop counting this long after the player was last seen.
export const MAX_CATCHUP_MS = 3600000;

export type StopReason = "materials" | "cap" | "stopped";
export type IdleEvent = "arrived" | "encounter" | "fight" | "rested";

// What happened since the server last settled this player.
export interface IdleReport {
  cycles: number;
  items: Record<string, number>;
  xp: Record<string, number>;
  stop: StopReason | null;
  awayMs: number;
  event: IdleEvent | null;
  placeId: string | null;
  encounterId: string | null;
  achievements: string[];
}

export function emptyReport(awayMs: number): IdleReport {
  return { cycles: 0, items: {}, xp: {}, stop: null, awayMs, event: null, placeId: null, encounterId: null, achievements: [] };
}

export interface CycleInput {
  startedAt: number;
  durationMs: number;
  now: number;
  lastSeenAt: number;
  // How many more cycles' worth of inputs the player owns.
  affordable: number;
}

export interface CyclePlan {
  completed: number;
  // Cycles started by this settle, whose inputs must be taken now.
  extraStarts: number;
  running: { startedAt: number } | null;
  stop: StopReason | null;
}

// The inputs of the running cycle were already taken when it started.
export function planCycles({ startedAt, durationMs, now, lastSeenAt, affordable }: CycleInput): CyclePlan {
  const limit = Math.min(now, Math.max(lastSeenAt, startedAt) + MAX_CATCHUP_MS);
  const capped = limit < now;
  const done = durationMs > 0 ? Math.max(0, Math.floor((limit - startedAt) / durationMs)) : 0;
  const starts = capped ? Math.max(0, done - 1) : done;
  if (starts > affordable) {
    return { completed: affordable + 1, extraStarts: affordable, running: null, stop: "materials" };
  }
  if (capped) return { completed: done, extraStarts: starts, running: null, stop: "cap" };
  return { completed: done, extraStarts: starts, running: { startedAt: startedAt + done * durationMs }, stop: null };
}

export function ratesPerHour(def: ActionDef, durationMs: number): { xp: number; items: ItemStack[] } {
  const perHour = (amount: number) => (durationMs > 0 ? Math.round((amount * 3600000) / durationMs) : 0);
  return { xp: perHour(def.xp), items: def.outputs.map((o) => ({ itemId: o.itemId, qty: perHour(o.qty) })) };
}
