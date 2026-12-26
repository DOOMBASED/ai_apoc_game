import type { TextEntry } from "./types";
import type { AttributeId } from "./content/attributes";
import type { SkillId } from "./content/skills";
import type { ItemId } from "./content/items";
import type { ActionId } from "./content/actions";
import type { LocationId } from "./content/locations";
import type { EnemyId } from "./content/enemies";
import type { NpcId } from "./content/npcs";
import type { PresetId } from "./content/presets";
import type { ProductId } from "./content/products";
import type { QuestId } from "./content/quests";
import type { AchievementId } from "./content/achievements";
import type { EncounterId } from "./content/encounters";

// Display names only. A missing id is a compile error.
const attributes: Record<AttributeId, TextEntry> = {
  might: { name: "Might" },
  agility: { name: "Agility" },
  intellect: { name: "Intellect" },
  tech: { name: "Tech" },
  perception: { name: "Perception" },
  resilience: { name: "Resilience" },
};

const skills: Record<SkillId, TextEntry> = {
  scavenging: { name: "Scavenging" },
  extraction: { name: "Extraction" },
  siphoning: { name: "Siphoning" },
  hydroponics: { name: "Hydroponics" },
  biochemistry: { name: "Biochemistry" },
  fabrication: { name: "Fabrication" },
  constructing: { name: "Constructing" },
  hacking: { name: "Hacking" },
  traversal: { name: "Traversal" },
  wayfinding: { name: "Wayfinding" },
  attack: { name: "Attack" },
  defence: { name: "Defence" },
  strength: { name: "Strength" },
  health: { name: "Health" },
};

const items: Record<ItemId, TextEntry> = {
  scrap: { name: "Scrap" },
  metal_ore: { name: "Metal Ore" },
  steel_bar: { name: "Steel Bar" },
  dirty_water: { name: "Dirty Water" },
  hydro_plant: { name: "Hydroponic Plant" },
  scrap_pick: { name: "Scrap Pick" },
  siphon_kit: { name: "Siphon Kit" },
  ration_pack: { name: "Ration Pack" },
  stim: { name: "Stim" },
  scrap_pistol: { name: "Scrap Pistol" },
  plated_vest: { name: "Plated Vest" },
  shock_emitter: { name: "Shock Emitter" },
  circuit_board: { name: "Circuit Board" },
  power_cell: { name: "Power Cell" },
  arc_rifle: { name: "Arc Rifle" },
};

const actions: Record<ActionId, TextEntry> = {
  scavenge_scrap: { name: "Scavenge scrap", desc: "You start picking through the rubble for anything worth keeping." },
  extract_ore: { name: "Extract metal ore", desc: "You swing the pick at a seam of ore in the broken ground." },
  siphon_water: { name: "Siphon water", desc: "You hook the siphon kit to a pipe and let it drip." },
  grow_plants: { name: "Grow plants", desc: "You tend the trays under the grow lamps." },
  cook_ration: { name: "Prepare ration pack", desc: "You boil the water and press the plants into rations." },
  smelt_steel: { name: "Smelt steel", desc: "You feed ore into the furnace and wait for it to run." },
  craft_pistol: { name: "Fabricate scrap pistol", desc: "You lay out the parts of a pistol on the bench." },
  craft_emitter: { name: "Fabricate shock emitter", desc: "You start winding the coil of an emitter." },
  craft_vest: { name: "Fabricate plated vest", desc: "You start riveting plates onto a vest." },
  strip_circuits: { name: "Strip circuit boards", desc: "You pry the panels open and start pulling boards." },
  drain_cells: { name: "Drain power cells", desc: "You clip the siphon kit to a cell and watch the needle climb." },
  craft_rifle: { name: "Fabricate arc rifle", desc: "You lay out the boards and cells and start on the rifle." },
};

const locations: Record<LocationId, TextEntry> = {
  haven_station: { name: "Haven Station", desc: "A fortified rail hub that the last settlers call home." },
  rustfield_ruins: { name: "Rustfield Ruins", desc: "A collapsed factory district. Scrap crawlers nest here." },
  dead_coast: { name: "The Dead Coast", desc: "A toxic shoreline with pipes that still hold fluids." },
  substation_nine: { name: "Substation Nine", desc: "A dead power station. Something in the dark still draws current." },
};

const enemies: Record<EnemyId, TextEntry> = {
  scrap_crawler: { name: "Scrap Crawler" },
  rogue_drone: { name: "Rogue Drone" },
  raider: { name: "Wasteland Raider" },
  sentry_drone: { name: "Sentry Drone" },
  substation_warden: { name: "Substation Warden" },
};

const npcs: Record<NpcId, TextEntry> = {
  quartermaster: { name: "Quartermaster Voss", desc: "She weighs every bolt twice and trusts nobody's count but her own." },
  field_medic: { name: "Doc Maren", desc: "A tired medic with a locked cabinet and steady hands." },
  coast_trader: { name: "Old Tam", desc: "He has sold salvage on this shore since before the machines woke." },
};

const quests: Record<QuestId, TextEntry> = {
  scrap_run: { name: "Scrap Run", desc: "The walls are patched with hope. Bring in some scrap and I will find you something useful." },
  thin_the_swarm: { name: "Thin the Swarm", desc: "Crawlers are nesting in the ruins again. Make them regret it." },
  arm_the_gate: { name: "Arm the Gate", desc: "I need to know you can make a weapon that fires twice." },
  shoreline: { name: "The Shoreline", desc: "Old Tam has gone quiet. Go to the coast and see that he is still there." },
  field_rations: { name: "Field Rations", desc: "Nobody heals on an empty stomach. Cook me a batch." },
  clinic_stock: { name: "Clinic Stock", desc: "The cabinet is nearly bare. Bring me plants and rations." },
  bad_water: { name: "Bad Water", desc: "The pipes still run. Fill my drums before the tide does." },
  safe_road: { name: "Safe Road", desc: "Raiders sit on the road and call it a toll. Clear them out and I will show you another way inland." },
  lights_out: { name: "Lights Out", desc: "Tam's road ends at Substation Nine, and something there still has power. Turn it off." },
  daily_scrap: { name: "Daily: Scrap", desc: "The walls always need more." },
  daily_steel: { name: "Daily: Steel", desc: "Bars, straight ones, by tonight." },
  daily_fights: { name: "Daily: Patrol", desc: "Win a few fights out there. I do not care which." },
  daily_rations: { name: "Daily: Meals", desc: "The evening queue is long again." },
  daily_plants: { name: "Daily: Harvest", desc: "Keep the trays growing." },
  daily_water: { name: "Daily: Water", desc: "Same drums, same pipes." },
  daily_trips: { name: "Daily: Courier", desc: "Walk the roads and tell me what has changed." },
};

const presets: Record<PresetId, TextEntry> = {
  scavenger: { name: "Scavenger", desc: "Sharp eyes and quick feet." },
  engineer: { name: "Engineer", desc: "Builds and repairs anything." },
  soldier: { name: "Soldier", desc: "Strong and hard to put down." },
  hacker: { name: "Hacker", desc: "Opens locks and terminals." },
  medic: { name: "Medic", desc: "Keeps people alive." },
  drifter: { name: "Drifter", desc: "No specialty, no weakness." },
};

const achievements: Record<AchievementId, TextEntry> = {
  first_blood: { name: "First Blood", desc: "Win a fight." },
  exterminator: { name: "Exterminator", desc: "Win 25 fights." },
  scrap_hoarder: { name: "Scrap Hoarder", desc: "Gather 500 scrap." },
  gunsmith: { name: "Gunsmith", desc: "Craft a scrap pistol." },
  well_travelled: { name: "Well Travelled", desc: "Reach all three of the first places." },
  road_worn: { name: "Road Worn", desc: "Finish 50 trips." },
};

const products: Record<ProductId, TextEntry> = {
  supporter_pass: { name: "Supporter Pass" },
  portrait_pack_1: { name: "Portrait Pack I" },
  queue_slot_1: { name: "Extra Action Slot" },
};

const encounters: Record<EncounterId, TextEntry> = {
  scrap_cache: { name: "Scrap Cache", desc: "You spot a half-buried crate of salvage beside the route." },
  toxic_cloud: { name: "Toxic Cloud", desc: "A yellow haze drifts across the path." },
  wandering_trader: { name: "Wandering Trader", desc: "A lone trader with a patched-up cart waves you over." },
  crashed_courier: { name: "Crashed Courier Drone", desc: "A sparking delivery drone lies in a crater, its cargo hatch jammed." },
  ambush_crawlers: { name: "Crawler Swarm", desc: "Scrap crawlers pour out of the rubble." },
  ambush_drones: { name: "Drone Patrol", desc: "A rogue drone drops from the smoke with its weapons hot." },
  ambush_raiders: { name: "Raider Ambush", desc: "Raiders step out from behind a wreck." },
};

// Keys are "encounterId:choiceId". name is the button label and desc is the result.
// A choice with a check also needs "encounterId:choiceId:fail" for the failure result.
const choices: Record<string, TextEntry> = {
  "scrap_cache:take": { name: "Grab it", desc: "You haul the crate open and take what is useful." },
  "toxic_cloud:push_through": { name: "Push through", desc: "You hold your breath and make it through." },
  "toxic_cloud:push_through:fail": { name: "Failed", desc: "You stagger, coughing, and lose time before you recover." },
  "toxic_cloud:detour": { name: "Take the long way round", desc: "The detour costs time but keeps you safe." },
  "wandering_trader:talk": { name: "Talk", desc: "The trader likes your manner and hands you a ration pack." },
  "wandering_trader:talk:fail": { name: "Failed", desc: "The trader shrugs and turns away." },
  "wandering_trader:ignore": { name: "Keep walking", desc: "You nod and keep moving." },
  "crashed_courier:salvage": { name: "Salvage it", desc: "You pry the hatch open and pull out parts and a stim." },
  "crashed_courier:salvage:fail": { name: "Failed", desc: "The hatch gives way badly and you only save some scrap." },
  "crashed_courier:leave": { name: "Leave it", desc: "You leave it for someone braver." },
};

export const TEXT = { attributes, skills, items, actions, locations, enemies, npcs, quests, presets, achievements, products, encounters, choices };
export type TextKind = keyof typeof TEXT;

function entryOf(kind: TextKind, id: string): TextEntry | undefined {
  const table: Record<string, TextEntry> = TEXT[kind];
  return Object.hasOwn(table, id) ? table[id] : undefined;
}

export function nameOf(kind: TextKind, id: string): string {
  return entryOf(kind, id)?.name ?? id;
}

export function descOf(kind: TextKind, id: string): string {
  return entryOf(kind, id)?.desc ?? "";
}
