import { registry } from "../types";
import type { EnemyDef, LootEntry } from "../types";

export const ENEMIES = registry<EnemyDef>()({
  scrap_crawler: { locationId: "rustfield_ruins", hp: 10, attack: 2, defence: 1, strength: 1, lootTable: "crawler_drops" },
  rogue_drone: { locationId: "rustfield_ruins", hp: 18, attack: 4, defence: 3, strength: 3, lootTable: "drone_drops" },
  raider: { locationId: "dead_coast", hp: 30, attack: 6, defence: 5, strength: 6, lootTable: "raider_drops" },
});

export type EnemyId = keyof typeof ENEMIES;

export const LOOT_TABLES = registry<LootEntry[]>()({
  crawler_drops: [
    { itemId: "scrap", chance: 1, min: 1, max: 3 },
    { itemId: "metal_ore", chance: 0.3, min: 1, max: 1 },
  ],
  drone_drops: [
    { itemId: "steel_bar", chance: 0.2, min: 1, max: 1 },
    { itemId: "stim", chance: 0.1, min: 1, max: 1 },
  ],
  raider_drops: [
    { itemId: "ration_pack", chance: 0.4, min: 1, max: 2 },
    { itemId: "plated_vest", chance: 0.05, min: 1, max: 1 },
    { itemId: "scrap_pistol", chance: 0.05, min: 1, max: 1 },
  ],
});
