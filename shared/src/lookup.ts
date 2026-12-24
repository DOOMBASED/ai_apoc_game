import type {
  ActionDef,
  EncounterDef,
  EnemyDef,
  ItemDef,
  LocationDef,
  LootEntry,
  NpcDef,
  QuestDef,
  SkillDef,
  TerrainDef,
} from "./types";
import { ACTIONS } from "./content/actions";
import { ENEMIES, LOOT_TABLES } from "./content/enemies";
import { ITEMS } from "./content/items";
import { LOCATIONS } from "./content/locations";
import { SKILLS } from "./content/skills";
import { ENCOUNTERS } from "./content/encounters";
import { NPCS } from "./content/npcs";
import { QUESTS } from "./content/quests";
import { TERRAINS } from "./content/terrains";

function pick<T>(entries: Record<string, T>, id: string): T | undefined {
  return Object.hasOwn(entries, id) ? entries[id] : undefined;
}

export const getAction = (id: string): ActionDef | undefined => pick<ActionDef>(ACTIONS, id);
export const getItem = (id: string): ItemDef | undefined => pick<ItemDef>(ITEMS, id);
export const getLocation = (id: string): LocationDef | undefined => pick<LocationDef>(LOCATIONS, id);
export const getSkill = (id: string): SkillDef | undefined => pick<SkillDef>(SKILLS, id);
export const getEncounter = (id: string): EncounterDef | undefined => pick<EncounterDef>(ENCOUNTERS, id);
export const getTerrain = (id: string): TerrainDef | undefined => pick<TerrainDef>(TERRAINS, id);
export const getEnemy = (id: string): EnemyDef | undefined => pick<EnemyDef>(ENEMIES, id);
export const getNpc = (id: string): NpcDef | undefined => pick<NpcDef>(NPCS, id);
export const getQuest = (id: string): QuestDef | undefined => pick<QuestDef>(QUESTS, id);
export const getLootTable = (id: string): LootEntry[] | undefined => pick<LootEntry[]>(LOOT_TABLES, id);
