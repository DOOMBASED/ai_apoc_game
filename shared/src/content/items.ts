import { registry } from "../types";
import type { ItemDef } from "../types";

export const ITEMS = registry<ItemDef>()({
  scrap: { type: "resource", value: 1 },
  metal_ore: { type: "resource", value: 2 },
  steel_bar: { type: "resource", value: 8 },
  dirty_water: { type: "resource", value: 1 },
  hydro_plant: { type: "resource", value: 2 },
  scrap_pick: { type: "tool", value: 20 },
  siphon_kit: { type: "tool", value: 25 },
  ration_pack: { type: "food", value: 5, heal: 10 },
  stim: { type: "consumable", value: 15, heal: 25 },
  scrap_pistol: { type: "weapon", value: 60, attack: 4 },
  plated_vest: { type: "armor", value: 50, defence: 3 },
  shock_emitter: { type: "gadget", value: 45, attack: 2 },
  circuit_board: { type: "resource", value: 3 },
  power_cell: { type: "resource", value: 4 },
  arc_rifle: { type: "weapon", value: 150, attack: 7 },
});

export type ItemId = keyof typeof ITEMS;
