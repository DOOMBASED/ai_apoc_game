import { attributeModifier } from "./attributes";
import { getEncounter, getTerrain } from "./lookup";
import { travelDurationMs } from "./timing";
import type { EncounterTableEntry, TripLeg } from "./types";

export interface TripInput {
  terrains: string[];
  rand: () => number;
  traversalLevel: number;
  wayfindingLevel: number;
  perception: number;
  seen: ReadonlySet<string>;
  allowAmbush: boolean;
  chanceScale: number;
}

// Chance to avoid an encounter: 1% per Wayfinding level above 1, plus 2% per Perception modifier point. Capped at 95%.
export function avoidChance(wayfindingLevel: number, perception: number): number {
  const raw = 0.01 * (wayfindingLevel - 1) + 0.02 * Math.max(0, attributeModifier(perception));
  return Math.min(0.95, Math.max(0, raw));
}

function pickEncounter(
  table: EncounterTableEntry[],
  used: ReadonlySet<string>,
  allowAmbush: boolean,
  rand: () => number,
): string | null {
  const options = table.filter((entry) => {
    const def = getEncounter(entry.encounterId);
    if (!def) return false;
    if (def.once && used.has(entry.encounterId)) return false;
    return allowAmbush || def.kind === "event";
  });
  const total = options.reduce((sum, option) => sum + option.weight, 0);
  if (total <= 0) return null;
  let roll = rand() * total;
  for (const option of options) {
    roll -= option.weight;
    if (roll < 0) return option.encounterId;
  }
  return options[options.length - 1]?.encounterId ?? null;
}

// Plans a whole trip. Each leg ends at an encounter; the last leg ends at the destination.
// The last cell is the destination, so no encounter is rolled there.
export function planTrip(input: TripInput): TripLeg[] {
  const legs: TripLeg[] = [];
  const used = new Set(input.seen);
  const avoid = avoidChance(input.wayfindingLevel, input.perception);
  let legMs = 0;
  for (let i = 0; i < input.terrains.length; i++) {
    const terrain = getTerrain(input.terrains[i] ?? "");
    if (!terrain) continue;
    legMs += travelDurationMs(terrain.msPerCell, input.traversalLevel);
    if (i === input.terrains.length - 1) continue;
    const chance = Math.min(1, terrain.encounterChance * input.chanceScale * (1 - avoid));
    if (input.rand() >= chance) continue;
    const encounterId = pickEncounter(terrain.table, used, input.allowAmbush, input.rand);
    if (!encounterId) continue;
    if (getEncounter(encounterId)?.once) used.add(encounterId);
    legs.push({ ms: legMs, encounterId });
    legMs = 0;
  }
  legs.push({ ms: legMs, encounterId: null });
  return legs;
}

// How far along the whole trip the player is, from 0 to 1.
export function tripFraction(legMs: number[], leg: number, elapsedInLegMs: number): number {
  const total = legMs.reduce((sum, ms) => sum + ms, 0);
  if (total <= 0) return 1;
  const before = legMs.slice(0, leg).reduce((sum, ms) => sum + ms, 0);
  const current = Math.min(Math.max(0, elapsedInLegMs), legMs[leg] ?? 0);
  return Math.min(1, (before + current) / total);
}

// How far along the current leg the player is, plus remaining time and whether they're still waiting out a delay.
export function tripProgress(trip: { legMs: number[]; leg: number; startedAt: number; endsAt: number }, now: number): { fraction: number; leftMs: number; held: boolean } {
  const walkMs = trip.legMs[trip.leg] ?? 0;
  const legLeft = Math.max(0, trip.endsAt - now);
  const leftMs = legLeft + trip.legMs.slice(trip.leg + 1).reduce((sum, ms) => sum + ms, 0);
  const fraction = tripFraction(trip.legMs, trip.leg, walkMs - legLeft);
  const held = trip.endsAt - trip.startedAt > walkMs && legLeft > walkMs;
  return { fraction, leftMs, held };
}
