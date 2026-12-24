import { registry } from "../types";
import type { AchievementDef } from "../types";

export const ACHIEVEMENTS = registry<AchievementDef>()({
  first_blood: {
    goals: [{ kind: "defeat", count: 1 }],
    reward: { credits: 20 },
  },
  exterminator: {
    goals: [{ kind: "defeat", count: 25 }],
    reward: { credits: 150 },
  },
  scrap_hoarder: {
    goals: [{ kind: "make", id: "scrap", count: 500 }],
    reward: { credits: 100 },
  },
  gunsmith: {
    goals: [{ kind: "make", id: "scrap_pistol", count: 1 }],
    reward: { credits: 60 },
  },
  well_travelled: {
    goals: [
      { kind: "reach", id: "haven_station", count: 1 },
      { kind: "reach", id: "rustfield_ruins", count: 1 },
      { kind: "reach", id: "dead_coast", count: 1 },
    ],
    reward: { credits: 30 },
  },
  road_worn: {
    goals: [{ kind: "reach", count: 50 }],
    reward: { credits: 100 },
  },
});

export type AchievementId = keyof typeof ACHIEVEMENTS;