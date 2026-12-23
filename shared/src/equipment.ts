import { attributeModifier } from "./attributes";
import { TECH_ATTACK_PER_MOD } from "./combat-config";
import { getItem } from "./lookup";
import { START_LOCATION } from "./start";
import type { ItemStack, ItemType } from "./types";

export const EQUIP_SLOTS = ["weapon", "body", "gadget"] as const;
export type EquipSlot = (typeof EQUIP_SLOTS)[number];

const SLOT_BY_TYPE: Partial<Record<ItemType, EquipSlot>> = { weapon: "weapon", armor: "body", gadget: "gadget" };

// The slot an item goes in, or null when it cannot be worn.
export function slotOf(itemId: string): EquipSlot | null {
  const type = getItem(itemId)?.type;
  return (type && SLOT_BY_TYPE[type]) ?? null;
}

// Totals from everything worn. Tech changes the attack total; defence is flat.
export function gearBonus(itemIds: string[], tech: number): { attack: number; defence: number } {
  let attack = 0;
  let defence = 0;
  for (const itemId of itemIds) {
    const item = getItem(itemId);
    attack += item?.attack ?? 0;
    defence += item?.defence ?? 0;
  }
  return { attack: Math.max(0, Math.round(attack * (1 + TECH_ATTACK_PER_MOD * attributeModifier(tech)))), defence };
}

// What a defeated player loses. Tools stay, because they cannot be made again.
export function droppedOnDeath(carried: ItemStack[], worn: string[]): ItemStack[] {
  const totals: Record<string, number> = {};
  for (const { itemId, qty } of [...carried, ...worn.map((id) => ({ itemId: id, qty: 1 }))]) {
    if (qty > 0 && getItem(itemId)?.type !== "tool") totals[itemId] = (totals[itemId] ?? 0) + qty;
  }
  return Object.entries(totals).map(([itemId, qty]) => ({ itemId, qty }));
}

// Where the dropped items lie: the far end of the trip, so the player has to travel to get them back.
export function stashPlace(from: string, to: string | null): string {
  return to === null || to === START_LOCATION ? from : to;
}
