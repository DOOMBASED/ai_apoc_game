import { registry } from "../types";
import type { QuestDef } from "../types";

export const QUESTS = registry<QuestDef>()({
  scrap_run: {
    npcId: "quartermaster",
    after: [],
    daily: false,
    goals: [{ kind: "make", id: "scrap", count: 20 }],
    reward: { credits: 40, items: [{ itemId: "shock_emitter", qty: 1 }] },
  },
  thin_the_swarm: {
    npcId: "quartermaster",
    after: ["scrap_run"],
    daily: false,
    goals: [{ kind: "defeat", id: "scrap_crawler", count: 3 }],
    reward: { credits: 60, items: [{ itemId: "steel_bar", qty: 2 }], xp: [{ skill: "attack", amount: 100 }, { skill: "strength", amount: 100 }, { skill: "defence", amount: 100 }, { skill: "health", amount: 100 }, { skill: "fabrication", amount: 150 }] },
  },
  arm_the_gate: {
    npcId: "quartermaster",
    after: ["thin_the_swarm"],
    daily: false,
    goals: [
      { kind: "make", id: "steel_bar", count: 5 },
      { kind: "make", id: "scrap_pistol", count: 1 },
    ],
    reward: { credits: 120 },
  },
  shoreline: {
    npcId: "field_medic",
    after: [],
    daily: false,
    goals: [{ kind: "reach", id: "dead_coast", count: 1 }],
    reward: { credits: 20, xp: [{ skill: "traversal", amount: 50 }] },
  },
  field_rations: {
    npcId: "field_medic",
    after: ["shoreline"],
    daily: false,
    goals: [{ kind: "make", id: "ration_pack", count: 5 }],
    reward: { credits: 45, items: [{ itemId: "stim", qty: 2 }] },
  },
  clinic_stock: {
    npcId: "field_medic",
    after: ["field_rations"],
    daily: false,
    goals: [
      { kind: "bring", id: "hydro_plant", count: 10 },
      { kind: "bring", id: "ration_pack", count: 3 },
    ],
    reward: { credits: 70, xp: [{ skill: "biochemistry", amount: 100 }] },
  },
  bad_water: {
    npcId: "coast_trader",
    after: [],
    daily: false,
    goals: [{ kind: "make", id: "dirty_water", count: 20 }],
    reward: { credits: 40 },
  },
  safe_road: {
    npcId: "coast_trader",
    after: ["bad_water"],
    daily: false,
    goals: [{ kind: "defeat", id: "raider", count: 2 }],
    reward: { credits: 60, items: [{ itemId: "plated_vest", qty: 1 }] },
  },
  lights_out: {
    npcId: "quartermaster",
    after: ["arm_the_gate", "safe_road"],
    daily: false,
    goals: [{ kind: "defeat", id: "substation_warden", count: 1 }],
    reward: { credits: 200, xp: [{ skill: "attack", amount: 200 }, { skill: "strength", amount: 200 }, { skill: "defence", amount: 200 }, { skill: "health", amount: 200 }] },
  },
  daily_scrap: {
    npcId: "quartermaster",
    after: [],
    daily: true,
    goals: [{ kind: "make", id: "scrap", count: 100 }],
    reward: { credits: 150 },
  },
  daily_steel: {
    npcId: "quartermaster",
    after: [],
    daily: true,
    goals: [{ kind: "make", id: "steel_bar", count: 15 }],
    reward: { credits: 100 },
  },
  daily_fights: {
    npcId: "quartermaster",
    after: [],
    daily: true,
    goals: [{ kind: "defeat", count: 5 }],
    reward: { credits: 100 },
  },
  daily_rations: {
    npcId: "field_medic",
    after: [],
    daily: true,
    goals: [{ kind: "make", id: "ration_pack", count: 10 }],
    reward: { credits: 70 },
  },
  daily_plants: {
    npcId: "field_medic",
    after: [],
    daily: true,
    goals: [{ kind: "make", id: "hydro_plant", count: 100 }],
    reward: { credits: 125 },
  },
  daily_water: {
    npcId: "coast_trader",
    after: [],
    daily: true,
    goals: [{ kind: "make", id: "dirty_water", count: 60 }],
    reward: { credits: 120 },
  },
  daily_trips: {
    npcId: "coast_trader",
    after: [],
    daily: true,
    goals: [{ kind: "reach", count: 8 }],
    reward: { credits: 60 },
  },
});

export type QuestId = keyof typeof QUESTS;
