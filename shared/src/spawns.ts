import type { SpawnDef } from "./types";

export function spawnState(
  def: SpawnDef,
  row: { left: number; updatedAt: number } | undefined,
  now: number,
): { left: number; updatedAt: number; nextMs: number | null } {
  if (!row) {
    return { left: def.max, updatedAt: now, nextMs: null };
  }

  const elapsed = now - row.updatedAt;
  const gained = elapsed > 0 ? Math.floor(elapsed / def.respawnMs) : 0;
  const left = Math.min(row.left + gained, def.max);

  if (left === def.max) {
    return { left, updatedAt: now, nextMs: null };
  }

  const newUpdatedAt = row.updatedAt + gained * def.respawnMs;
  const nextMs = newUpdatedAt + def.respawnMs - now;

  return { left, updatedAt: newUpdatedAt, nextMs };
}
