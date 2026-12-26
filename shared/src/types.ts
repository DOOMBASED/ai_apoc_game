export type SkillCategory = "gathering" | "artisan" | "support" | "combat";

export interface SkillDef {
  category: SkillCategory;
  attribute: string;
}

export type ItemType = "resource" | "tool" | "food" | "consumable" | "weapon" | "armor" | "gadget";

export interface ItemDef {
  type: ItemType;
  value: number;
  attack?: number;
  defence?: number;
  heal?: number;
}

export interface ItemStack {
  itemId: string;
  qty: number;
}

// A recipe is an action that has inputs.
export interface ActionDef {
  skill: string;
  locationId: string;
  baseMs: number;
  xp: number;
  requiredLevel: number;
  toolItemId?: string;
  inputs: ItemStack[];
  outputs: ItemStack[];
}

// xp is the Traversal xp for completing the trip.
export interface LocationLink {
  to: string;
  xp: number;
}

export type LocationType = "town" | "wild" | "ambush" | "pvp";

export interface SpawnDef {
  enemyId: string;
  max: number;
  respawnMs: number;
}

// x and y are cells of the map grid in content/map.ts.
export interface LocationDef {
  type: LocationType;
  x: number;
  y: number;
  links: LocationLink[];
  spawns?: SpawnDef[];
  // Quest a player must complete before they can travel here.
  unlockQuest?: string;
  // Enemy that must be defeated once before this location can be accessed.
  bossId?: string;
}

export interface Cell {
  x: number;
  y: number;
}

export interface EncounterTableEntry {
  encounterId: string;
  weight: number;
}

// encounterChance is the chance (0 to 1) of an encounter on each cell crossed.
export interface TerrainDef {
  symbol: string;
  msPerCell: number;
  encounterChance: number;
  table: EncounterTableEntry[];
}

export type EncounterKind = "event" | "ambush";

// A check is a d20 roll plus the attribute modifier, against the difficulty.
export interface CheckDef {
  attribute: string;
  difficulty: number;
}

export interface Outcome {
  items?: ItemStack[];
  xp?: { skill: string; amount: number };
  delayMs?: number;
}

export interface ChoiceDef {
  id: string;
  check?: CheckDef;
  success: Outcome;
  failure?: Outcome;
}

export interface EncounterDef {
  kind: EncounterKind;
  once: boolean;
  enemyId?: string;
  choices: ChoiceDef[];
}

// The server plans a trip when it starts. Each leg ends at an encounter, except the last.
export interface TripLeg {
  ms: number;
  encounterId: string | null;
}

export interface TripState {
  legs: TripLeg[];
  leg: number;
  pending: string | null;
}

export interface EnemyDef {
  locationId: string;
  hp: number;
  attack: number;
  defence: number;
  strength: number;
  lootTable: string;
}

// tools are never traded, because a player could sell the one they need.
export interface NpcDef {
  locationId: string;
  sells: string[];
  buys: ItemType[];
}

export type GoalKind = "make" | "defeat" | "reach" | "bring";

export interface GoalDef {
  kind: GoalKind;
  id?: string;
  count: number;
}

export interface RewardDef {
  credits?: number;
  items?: ItemStack[];
  xp?: { skill: string; amount: number }[];
}

export interface QuestDef {
  npcId: string;
  after: string[];
  daily: boolean;
  goals: GoalDef[];
  reward: RewardDef;
}

export interface AchievementDef {
  goals: GoalDef[];
  reward: RewardDef;
}

export type QuestStatus = "active" | "dropped" | "done";

export interface QuestRow {
  questId: string;
  status: QuestStatus;
  progress: number[];
  day: string | null;
}

export interface LootEntry {
  itemId: string;
  chance: number;
  min: number;
  max: number;
}

export interface PresetDef {
  attributes: Record<string, number>;
}

export type ProductKind = "subscription" | "cosmetic" | "convenience";

export interface ProductDef {
  kind: ProductKind;
  priceUsdCents: number;
}

export interface TextEntry {
  name: string;
  desc?: string;
}

// Keeps the ids of a registry as literal types while checking every entry.
export function registry<T>() {
  return <K extends string>(entries: Record<K, T>): Record<K, T> => entries;
}
