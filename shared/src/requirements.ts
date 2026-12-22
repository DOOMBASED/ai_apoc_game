import type { ActionDef } from "./types";

export interface PlayerView {
  locationId: string;
  skillLevel: number;
  inventory: Record<string, number>;
}

// Returns the reason an action cannot start, or null when it can.
export function meetsRequirements(def: ActionDef, player: PlayerView): string | null {
  if (player.locationId !== def.locationId) return "Wrong location";
  if (player.skillLevel < def.requiredLevel) return "Skill level too low";
  if (def.toolItemId && (player.inventory[def.toolItemId] ?? 0) < 1) return "Missing tool";
  for (const input of def.inputs) {
    if ((player.inventory[input.itemId] ?? 0) < input.qty) return "Missing materials";
  }
  return null;
}
