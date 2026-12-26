import { getLocation } from "./lookup";
import type { QuestRow } from "./types";

export function isUnlocked(locationId: string, rows: QuestRow[]): boolean {
  const location = getLocation(locationId);
  if (!location) return false;
  if (!location.unlockQuest) return true;
  return rows.some((row) => row.questId === location.unlockQuest && row.status === "done");
}

export function isCleared(locationId: string, counts: Record<string, number>): boolean {
  const location = getLocation(locationId);
  if (!location) return false;
  if (!location.bossId) return true;
  return (counts[`defeat:${location.bossId}`] ?? 0) >= 1;
}
