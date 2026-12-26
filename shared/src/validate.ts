import { ATTRIBUTE_IDS } from "./content/attributes";
import { SKILLS } from "./content/skills";
import { ITEMS } from "./content/items";
import { ACTIONS } from "./content/actions";
import { LOCATIONS } from "./content/locations";
import { ENEMIES, LOOT_TABLES } from "./content/enemies";
import { NPCS } from "./content/npcs";
import { QUESTS } from "./content/quests";
import { PRESETS } from "./content/presets";
import { PRODUCTS } from "./content/products";
import { MAP_ROWS } from "./content/map";
import { TERRAINS } from "./content/terrains";
import { ENCOUNTERS } from "./content/encounters";
import { TEXT } from "./text";
import { START_LOCATION, STARTER_ITEMS } from "./start";
import { validatePointBuy } from "./attributes";

// Checks that content ids refer to things that exist. Returns a list of problems.
export function validateContent(): string[] {
  const errors: string[] = [];
  const attributes: readonly string[] = ATTRIBUTE_IDS;
  const has = (entries: object, id: string) => Object.hasOwn(entries, id);

  for (const [id, skill] of Object.entries(SKILLS)) {
    if (!attributes.includes(skill.attribute)) errors.push(`skill ${id}: unknown attribute ${skill.attribute}`);
  }

  for (const [id, action] of Object.entries(ACTIONS)) {
    if (!has(SKILLS, action.skill)) errors.push(`action ${id}: unknown skill ${action.skill}`);
    if (!has(LOCATIONS, action.locationId)) errors.push(`action ${id}: unknown location ${action.locationId}`);
    if (action.requiredLevel < 1) errors.push(`action ${id}: required level must be at least 1`);
    if (action.outputs.length === 0) errors.push(`action ${id}: has no outputs`);
    if (action.toolItemId && ITEMS[action.toolItemId as keyof typeof ITEMS]?.type !== "tool") {
      errors.push(`action ${id}: ${action.toolItemId} is not a tool item`);
    }
    for (const stack of [...action.inputs, ...action.outputs]) {
      if (!has(ITEMS, stack.itemId)) errors.push(`action ${id}: unknown item ${stack.itemId}`);
      if (stack.qty < 1) errors.push(`action ${id}: quantity must be at least 1`);
    }
  }

  for (const [id, location] of Object.entries(LOCATIONS)) {
    for (const link of location.links) {
      if (!has(LOCATIONS, link.to)) errors.push(`location ${id}: unknown link target ${link.to}`);
    }
    const seenEnemies = new Set<string>();
    for (const spawn of location.spawns ?? []) {
      if (!has(ENEMIES, spawn.enemyId)) errors.push(`location ${id}: spawn enemyId ${spawn.enemyId} not in ENEMIES`);
      if (spawn.max < 1) errors.push(`location ${id}: spawn ${spawn.enemyId} max below 1`);
      if (spawn.respawnMs <= 0) errors.push(`location ${id}: spawn ${spawn.enemyId} respawnMs must be above 0`);
      if (seenEnemies.has(spawn.enemyId)) errors.push(`location ${id}: duplicate spawn enemyId ${spawn.enemyId}`);
      seenEnemies.add(spawn.enemyId);
    }
    if (location.unlockQuest && !has(QUESTS, location.unlockQuest)) {
      errors.push(`location ${id}: unlockQuest ${location.unlockQuest} not in QUESTS`);
    }
    if (location.bossId) {
      const spawnIds = new Set(location.spawns?.map((s) => s.enemyId) ?? []);
      if (!spawnIds.has(location.bossId)) {
        errors.push(`location ${id}: bossId ${location.bossId} not in spawns`);
      }
    }
    if (id === START_LOCATION && location.unlockQuest) {
      errors.push(`location ${id}: START_LOCATION must not have unlockQuest`);
    }
  }

  if (!has(LOCATIONS, START_LOCATION)) {
    errors.push(`start location ${START_LOCATION} does not exist`);
  } else {
    const seen = new Set<string>([START_LOCATION]);
    const queue = [START_LOCATION];
    while (queue.length > 0) {
      const current = queue.shift() as string;
      const links = has(LOCATIONS, current) ? LOCATIONS[current as keyof typeof LOCATIONS].links : [];
      for (const link of links) {
        if (!seen.has(link.to)) {
          seen.add(link.to);
          queue.push(link.to);
        }
      }
    }
    for (const id of Object.keys(LOCATIONS)) {
      if (!seen.has(id)) errors.push(`location ${id}: cannot be reached from ${START_LOCATION}`);
    }
  }

  for (const stack of STARTER_ITEMS) {
    if (!has(ITEMS, stack.itemId)) errors.push(`starter item ${stack.itemId} does not exist`);
  }

  for (const [id, enemy] of Object.entries(ENEMIES)) {
    if (!has(LOCATIONS, enemy.locationId)) errors.push(`enemy ${id}: unknown location ${enemy.locationId}`);
    if (!has(LOOT_TABLES, enemy.lootTable)) errors.push(`enemy ${id}: unknown loot table ${enemy.lootTable}`);
  }

  for (const [id, npc] of Object.entries(NPCS)) {
    if (!has(LOCATIONS, npc.locationId)) errors.push(`npc ${id}: unknown location ${npc.locationId}`);
    for (const itemId of npc.sells) {
      if (!has(ITEMS, itemId)) errors.push(`npc ${id}: unknown sell item ${itemId}`);
      const item = ITEMS[itemId as keyof typeof ITEMS];
      if (item?.type === "tool") errors.push(`npc ${id}: ${itemId} is a tool`);
      if (item !== undefined && item.value < 1) errors.push(`npc ${id}: ${itemId} value below 1`);
    }
    if (npc.buys.includes("tool")) errors.push(`npc ${id}: cannot buy tools`);
    if (npc.sells.length === 0 && npc.buys.length === 0) errors.push(`npc ${id}: neither sells nor buys anything`);
  }

  for (const [id, quest] of Object.entries(QUESTS)) {
    if (!has(NPCS, quest.npcId)) errors.push(`quest ${id}: unknown npcId ${quest.npcId}`);
    for (const afterId of quest.after) {
      if (afterId === id) errors.push(`quest ${id}: after references itself`);
      else if (!has(QUESTS, afterId)) errors.push(`quest ${id}: after references unknown quest ${afterId}`);
    }
    if (quest.daily && quest.after.length > 0) errors.push(`quest ${id}: daily quest has after`);
    if (quest.goals.length === 0) errors.push(`quest ${id}: has no goals`);
    for (const goal of quest.goals) {
      if (goal.count < 1) errors.push(`quest ${id}: goal ${goal.kind} count below 1`);
      if (goal.kind === "make") {
        if (goal.id && !has(ITEMS, goal.id)) errors.push(`quest ${id}: goal make unknown item ${goal.id}`);
      } else if (goal.kind === "bring") {
        if (!goal.id) errors.push(`quest ${id}: goal bring has no id`);
        else if (!has(ITEMS, goal.id)) errors.push(`quest ${id}: goal bring unknown item ${goal.id}`);
      } else if (goal.kind === "defeat") {
        if (goal.id && !has(ENEMIES, goal.id)) errors.push(`quest ${id}: goal defeat unknown enemy ${goal.id}`);
      } else if (goal.kind === "reach") {
        if (goal.id && !has(LOCATIONS, goal.id)) errors.push(`quest ${id}: goal reach unknown location ${goal.id}`);
      }
    }
    for (const item of quest.reward.items ?? []) {
      if (!has(ITEMS, item.itemId)) errors.push(`quest ${id}: reward item ${item.itemId} not in ITEMS`);
      else if (ITEMS[item.itemId as keyof typeof ITEMS]?.type === "tool") errors.push(`quest ${id}: reward item ${item.itemId} is a tool`);
    }
    for (const xpEntry of quest.reward.xp ?? []) {
      if (!has(SKILLS, xpEntry.skill)) errors.push(`quest ${id}: reward xp skill ${xpEntry.skill} not in SKILLS`);
    }
  }

  for (const [id, entries] of Object.entries(LOOT_TABLES)) {
    for (const entry of entries) {
      if (!has(ITEMS, entry.itemId)) errors.push(`loot table ${id}: unknown item ${entry.itemId}`);
      if (entry.chance <= 0 || entry.chance > 1) errors.push(`loot table ${id}: chance must be above 0 and at most 1`);
      if (entry.min < 1 || entry.max < entry.min) errors.push(`loot table ${id}: bad quantity range`);
    }
  }

  for (const [id, preset] of Object.entries(PRESETS)) {
    const problem = validatePointBuy(preset.attributes);
    if (problem) errors.push(`preset ${id}: ${problem}`);
  }

  for (const [id, product] of Object.entries(PRODUCTS)) {
    if (!Number.isInteger(product.priceUsdCents) || product.priceUsdCents <= 0) {
      errors.push(`product ${id}: price must be a positive whole number of cents`);
    }
  }

  for (const id of ["traversal", "wayfinding"]) {
    if (!has(SKILLS, id)) errors.push(`skill ${id} is needed by travel but does not exist`);
  }

  const width = MAP_ROWS[0]?.length ?? 0;
  const symbols = Object.values(TERRAINS).map((terrain) => terrain.symbol);
  if (new Set(symbols).size !== symbols.length) errors.push("terrain symbols must be unique");
  MAP_ROWS.forEach((row, y) => {
    if (row.length !== width) errors.push(`map row ${y}: wrong length`);
    for (const symbol of row) {
      if (!symbols.includes(symbol)) errors.push(`map row ${y}: unknown symbol ${symbol}`);
    }
  });
  for (const [id, location] of Object.entries(LOCATIONS)) {
    if (location.x < 0 || location.x >= width || location.y < 0 || location.y >= MAP_ROWS.length) {
      errors.push(`location ${id}: outside the map`);
    }
  }

  for (const [id, terrain] of Object.entries(TERRAINS)) {
    if (terrain.msPerCell <= 0) errors.push(`terrain ${id}: msPerCell must be above 0`);
    if (terrain.encounterChance < 0 || terrain.encounterChance > 1) errors.push(`terrain ${id}: encounterChance must be 0 to 1`);
    if (terrain.encounterChance > 0 && terrain.table.length === 0) errors.push(`terrain ${id}: has a chance but no table`);
    for (const entry of terrain.table) {
      if (!has(ENCOUNTERS, entry.encounterId)) errors.push(`terrain ${id}: unknown encounter ${entry.encounterId}`);
      if (entry.weight <= 0) errors.push(`terrain ${id}: weights must be above 0`);
    }
  }

  for (const [id, encounter] of Object.entries(ENCOUNTERS)) {
    if (encounter.kind === "ambush") {
      if (!encounter.enemyId || !has(ENEMIES, encounter.enemyId)) errors.push(`encounter ${id}: ambush needs a valid enemyId`);
      continue;
    }
    if (encounter.choices.length === 0) errors.push(`encounter ${id}: needs at least one choice`);
    const choiceIds = encounter.choices.map((choice) => choice.id);
    if (new Set(choiceIds).size !== choiceIds.length) errors.push(`encounter ${id}: duplicate choice ids`);
    for (const choice of encounter.choices) {
      const key = `${id}:${choice.id}`;
      if (!has(TEXT.choices, key)) errors.push(`encounter ${id}: no text for choice ${choice.id}`);
      if (choice.check) {
        if (!attributes.includes(choice.check.attribute)) errors.push(`encounter ${id}: unknown attribute ${choice.check.attribute}`);
        if (!has(TEXT.choices, `${key}:fail`)) errors.push(`encounter ${id}: no failure text for choice ${choice.id}`);
      }
      for (const outcome of [choice.success, choice.failure ?? {}]) {
        for (const stack of outcome.items ?? []) {
          if (!has(ITEMS, stack.itemId)) errors.push(`encounter ${id}: unknown item ${stack.itemId}`);
        }
        if (outcome.xp && !has(SKILLS, outcome.xp.skill)) errors.push(`encounter ${id}: unknown skill ${outcome.xp.skill}`);
      }
    }
  }

  return errors;
}
