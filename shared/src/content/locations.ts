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
    ],
  },
  rustfield_ruins: {
    type: "ambush",
    x: 5,
    y: 1,
    links: [{ to: "haven_station", xp: 8 }],
  },
  dead_coast: {
    type: "wild",
    x: 8,
    y: 4,
    links: [{ to: "haven_station", xp: 10 }],
  },
});

export type LocationId = keyof typeof LOCATIONS;
