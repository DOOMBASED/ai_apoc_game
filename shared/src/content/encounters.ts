import { registry } from "../types";
import type { EncounterDef } from "../types";

// Events have choices. Ambushes start a fight with enemyId once the combat step exists.
export const ENCOUNTERS = registry<EncounterDef>()({
  scrap_cache: {
    kind: "event",
    once: false,
    choices: [{ id: "take", success: { items: [{ itemId: "scrap", qty: 3 }] } }],
  },
  toxic_cloud: {
    kind: "event",
    once: false,
    choices: [
      {
        id: "push_through",
        check: { attribute: "resilience", difficulty: 12 },
        success: { xp: { skill: "traversal", amount: 5 } },
        failure: { delayMs: 8000 },
      },
      { id: "detour", success: { delayMs: 3000 } },
    ],
  },
  wandering_trader: {
    kind: "event",
    once: false,
    choices: [
      {
        id: "talk",
        check: { attribute: "perception", difficulty: 10 },
        success: { items: [{ itemId: "ration_pack", qty: 1 }] },
        failure: {},
      },
      { id: "ignore", success: {} },
    ],
  },
  crashed_courier: {
    kind: "event",
    once: true,
    choices: [
      {
        id: "salvage",
        check: { attribute: "tech", difficulty: 11 },
        success: {
          items: [{ itemId: "stim", qty: 1 }, { itemId: "steel_bar", qty: 2 }],
          xp: { skill: "fabrication", amount: 20 },
        },
        failure: { items: [{ itemId: "scrap", qty: 2 }] },
      },
      { id: "leave", success: {} },
    ],
  },
  ambush_crawlers: { kind: "ambush", once: false, enemyId: "scrap_crawler", choices: [] },
  ambush_drones: { kind: "ambush", once: false, enemyId: "rogue_drone", choices: [] },
  ambush_raiders: { kind: "ambush", once: false, enemyId: "raider", choices: [] },
});

export type EncounterId = keyof typeof ENCOUNTERS;
