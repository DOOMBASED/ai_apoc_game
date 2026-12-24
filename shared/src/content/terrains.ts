import { registry } from "../types";
import type { TerrainDef } from "../types";

// Travel time per cell and the encounter table for each terrain. Towns are safe.
export const TERRAINS = registry<TerrainDef>()({
  town: { symbol: "h", msPerCell: 1000, encounterChance: 0, table: [] },
  wasteland: {
    symbol: "w",
    msPerCell: 1500,
    encounterChance: 0.12,
    table: [
      { encounterId: "scrap_cache", weight: 10 },
      { encounterId: "wandering_trader", weight: 3 },
      { encounterId: "crashed_courier", weight: 1 },
      { encounterId: "ambush_raiders", weight: 2 },
    ],
  },
  ruins: {
    symbol: "r",
    msPerCell: 2000,
    encounterChance: 0.2,
    table: [
      { encounterId: "scrap_cache", weight: 6 },
      { encounterId: "toxic_cloud", weight: 6 },
      { encounterId: "crashed_courier", weight: 1 },
      { encounterId: "ambush_crawlers", weight: 8 },
      { encounterId: "ambush_drones", weight: 4 },
    ],
  },
  coast: {
    symbol: "c",
    msPerCell: 2500,
    encounterChance: 0.15,
    table: [
      { encounterId: "toxic_cloud", weight: 8 },
      { encounterId: "scrap_cache", weight: 4 },
      { encounterId: "wandering_trader", weight: 2 },
      { encounterId: "crashed_courier", weight: 1 },
    ],
  },
});

export type TerrainId = keyof typeof TERRAINS;
