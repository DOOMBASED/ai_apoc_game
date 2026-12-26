import { registry } from "../types";
import type { ActionDef } from "../types";

export const ACTIONS = registry<ActionDef>()({
  scavenge_scrap: {
    skill: "scavenging", locationId: "rustfield_ruins", baseMs: 3000, xp: 10, requiredLevel: 1,
    inputs: [], outputs: [{ itemId: "scrap", qty: 1 }],
  },
  extract_ore: {
    skill: "extraction", locationId: "rustfield_ruins", baseMs: 4000, xp: 14, requiredLevel: 1,
    toolItemId: "scrap_pick", inputs: [], outputs: [{ itemId: "metal_ore", qty: 1 }],
  },
  siphon_water: {
    skill: "siphoning", locationId: "dead_coast", baseMs: 4000, xp: 12, requiredLevel: 1,
    toolItemId: "siphon_kit", inputs: [], outputs: [{ itemId: "dirty_water", qty: 1 }],
  },
  grow_plants: {
    skill: "hydroponics", locationId: "haven_station", baseMs: 5000, xp: 12, requiredLevel: 1,
    inputs: [], outputs: [{ itemId: "hydro_plant", qty: 2 }],
  },
  cook_ration: {
    skill: "biochemistry", locationId: "haven_station", baseMs: 4000, xp: 15, requiredLevel: 1,
    inputs: [{ itemId: "hydro_plant", qty: 2 }, { itemId: "dirty_water", qty: 1 }],
    outputs: [{ itemId: "ration_pack", qty: 1 }],
  },
  smelt_steel: {
    skill: "fabrication", locationId: "haven_station", baseMs: 5000, xp: 18, requiredLevel: 1,
    inputs: [{ itemId: "metal_ore", qty: 2 }], outputs: [{ itemId: "steel_bar", qty: 1 }],
  },
  craft_pistol: {
    skill: "fabrication", locationId: "haven_station", baseMs: 8000, xp: 40, requiredLevel: 3,
    inputs: [{ itemId: "steel_bar", qty: 2 }, { itemId: "scrap", qty: 5 }],
    outputs: [{ itemId: "scrap_pistol", qty: 1 }],
  },
  craft_emitter: {
    skill: "fabrication", locationId: "haven_station", baseMs: 7000, xp: 30, requiredLevel: 2,
    inputs: [{ itemId: "steel_bar", qty: 1 }, { itemId: "scrap", qty: 8 }],
    outputs: [{ itemId: "shock_emitter", qty: 1 }],
  },
  craft_vest: {
    skill: "fabrication", locationId: "haven_station", baseMs: 9000, xp: 50, requiredLevel: 4,
    inputs: [{ itemId: "steel_bar", qty: 3 }, { itemId: "scrap", qty: 10 }],
    outputs: [{ itemId: "plated_vest", qty: 1 }],
  },
  strip_circuits: {
    skill: "scavenging", locationId: "substation_nine", baseMs: 4500, xp: 18, requiredLevel: 4,
    inputs: [], outputs: [{ itemId: "circuit_board", qty: 1 }],
  },
  drain_cells: {
    skill: "siphoning", locationId: "substation_nine", baseMs: 5000, xp: 20, requiredLevel: 4,
    toolItemId: "siphon_kit", inputs: [], outputs: [{ itemId: "power_cell", qty: 1 }],
  },
  craft_rifle: {
    skill: "fabrication", locationId: "haven_station", baseMs: 10000, xp: 80, requiredLevel: 6,
    inputs: [{ itemId: "steel_bar", qty: 3 }, { itemId: "circuit_board", qty: 4 }, { itemId: "power_cell", qty: 3 }],
    outputs: [{ itemId: "arc_rifle", qty: 1 }],
  },
});

export type ActionId = keyof typeof ACTIONS;
