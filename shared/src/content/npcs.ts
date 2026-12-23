import { registry } from "../types";
import type { NpcDef } from "../types";

export const NPCS = registry<NpcDef>()({
  quartermaster: { locationId: "haven_station", sells: ["steel_bar", "scrap_pistol", "plated_vest"], buys: ["resource", "weapon", "armor", "gadget"] },
  field_medic: { locationId: "haven_station", sells: ["ration_pack", "stim"], buys: ["food", "consumable"] },
  coast_trader: { locationId: "dead_coast", sells: ["ration_pack", "scrap"], buys: ["resource", "food"] },
});

export type NpcId = keyof typeof NPCS;
