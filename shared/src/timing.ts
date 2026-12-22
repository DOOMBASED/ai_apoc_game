import { attributeModifier } from "./attributes";

// Each modifier point changes gathering and crafting time by 2%. Time stays between 50% and 150%.
export function gatherDurationMs(baseMs: number, attributeScore: number): number {
  const factor = Math.min(1.5, Math.max(0.5, 1 - 0.02 * attributeModifier(attributeScore)));
  return Math.round(baseMs * factor);
}

// Each Traversal level shortens travel by 1%, down to half the base time.
export function travelDurationMs(baseMs: number, traversalLevel: number): number {
  const factor = Math.max(0.5, 1 - (traversalLevel - 1) * 0.01);
  return Math.round(baseMs * factor);
}

export function isActionDone(endsAt: number, now: number): boolean {
  return now >= endsAt;
}
