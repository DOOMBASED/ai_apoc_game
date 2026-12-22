import { registry } from "../types";
import type { SkillDef } from "../types";

export const SKILLS = registry<SkillDef>()({
  scavenging: { category: "gathering", attribute: "perception" },
  extraction: { category: "gathering", attribute: "might" },
  siphoning: { category: "gathering", attribute: "perception" },
  hydroponics: { category: "artisan", attribute: "intellect" },
  biochemistry: { category: "artisan", attribute: "intellect" },
  fabrication: { category: "artisan", attribute: "tech" },
  constructing: { category: "artisan", attribute: "intellect" },
  hacking: { category: "support", attribute: "tech" },
  traversal: { category: "support", attribute: "agility" },
  wayfinding: { category: "support", attribute: "perception" },
  attack: { category: "combat", attribute: "might" },
  defence: { category: "combat", attribute: "resilience" },
  strength: { category: "combat", attribute: "might" },
  health: { category: "combat", attribute: "resilience" },
});

export type SkillId = keyof typeof SKILLS;
export const SKILL_IDS = Object.keys(SKILLS) as SkillId[];
