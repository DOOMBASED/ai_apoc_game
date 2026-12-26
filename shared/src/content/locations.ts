import { registry } from "../types";
import type { LocationDef } from "../types";

// x and y are cells of the map in map.ts. xp is the Traversal xp for completing the trip.
export const LOCATIONS = registry<LocationDef>()({
  haven_station: {
    type: "town",
    x: 1,
    y: 2,
    links: [
      { to: "rustfield_ruins", xp: 8 },
      { to: "dead_coast", xp: 10 },
      { to: "substation_nine", xp: 9 },
    ],
  },
  rustfield_ruins: {
    type: "ambush",
    x: 5,
    y: 1,
    links: [{ to: "haven_station", xp: 8 }],
    spawns: [
      { enemyId: "scrap_crawler", max: 5, respawnMs: 60000 },
      { enemyId: "rogue_drone", max: 4, respawnMs: 120000 },
    ],
  },
  dead_coast: {
    type: "wild",
    x: 8,
    y: 4,
    links: [{ to: "haven_station", xp: 10 }],
    spawns: [
      { enemyId: "raider", max: 3, respawnMs: 180000 },
    ],
  },
  substation_nine: {
    type: "ambush",
    x: 4,
    y: 4,
    links: [{ to: "haven_station", xp: 9 }],
    unlockQuest: "safe_road",
    bossId: "substation_warden",
    spawns: [
      { enemyId: "substation_warden", max: 1, respawnMs: 600000 },
      { enemyId: "sentry_drone", max: 3, respawnMs: 180000 },
    ],
  },
});

export type LocationId = keyof typeof LOCATIONS;
