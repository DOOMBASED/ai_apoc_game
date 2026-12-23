import { and, eq } from "drizzle-orm";
import type { EquipSlot } from "../../../shared/src/index";
import type { Tx } from "../db/client";
import { equipment } from "../db/schema";
import { addItem } from "./grants";

export async function wornItems(tx: Tx, playerId: number): Promise<string[]> {
  const rows = await tx.select().from(equipment).where(eq(equipment.playerId, playerId));
  return rows.map((row) => row.itemId);
}

// Empties a slot and puts its item back in the inventory. Returns the item id, or null when the slot was empty.
export async function takeOff(tx: Tx, playerId: number, slot: EquipSlot): Promise<string | null> {
  const [row] = await tx
    .delete(equipment)
    .where(and(eq(equipment.playerId, playerId), eq(equipment.slot, slot)))
    .returning({ itemId: equipment.itemId });
  if (!row) return null;
  await addItem(tx, playerId, row.itemId, 1);
  return row.itemId;
}
