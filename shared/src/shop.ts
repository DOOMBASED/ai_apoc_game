import { getNpc, getItem } from "./lookup";
import { NPCS } from "./content/npcs";

export const BUY_RATE = 2;
export const SELL_RATE = 0.5;
export const MAX_TRADE_QTY = 1000000;

export function buyPrice(npcId: string, itemId: string): number | null {
  const npc = getNpc(npcId);
  if (!npc) return null;
  const item = getItem(itemId);
  if (!item) return null;
  if (!npc.sells.includes(itemId)) return null;
  return item.value * BUY_RATE;
}

export function sellPrice(npcId: string, itemId: string): number | null {
  const npc = getNpc(npcId);
  if (!npc) return null;
  const item = getItem(itemId);
  if (!item) return null;
  if (item.type === "tool") return null;
  if (!npc.buys.includes(item.type)) return null;
  return Math.ceil(item.value * SELL_RATE);
}

export function npcsAt(locationId: string): string[] {
  const result: string[] = [];
  for (const id of Object.keys(NPCS) as (keyof typeof NPCS)[]) {
    if (NPCS[id].locationId === locationId) result.push(id);
  }
  return result;
}