import { registry } from "../types";
import type { PresetDef } from "../types";

// Order of scores: might, agility, intellect, tech, perception, resilience. Each preset spends 20 points.
export const PRESETS = registry<PresetDef>()({
  scavenger: { attributes: { might: 11, agility: 12, intellect: 10, tech: 9, perception: 15, resilience: 11 } },
  engineer: { attributes: { might: 10, agility: 9, intellect: 15, tech: 15, perception: 9, resilience: 10 } },
  soldier: { attributes: { might: 15, agility: 11, intellect: 9, tech: 9, perception: 9, resilience: 15 } },
  hacker: { attributes: { might: 9, agility: 14, intellect: 11, tech: 15, perception: 10, resilience: 9 } },
  medic: { attributes: { might: 9, agility: 9, intellect: 15, tech: 10, perception: 11, resilience: 14 } },
  drifter: { attributes: { might: 12, agility: 12, intellect: 11, tech: 11, perception: 11, resilience: 11 } },
});

export type PresetId = keyof typeof PRESETS;
