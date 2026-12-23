import { and, eq, gt, inArray } from "drizzle-orm";
import { STASH_MS, droppedOnDeath, stashPlace } from "../../../shared/src/index";
import type { ItemStack } from "../../../shared/src/index";
import type { Tx } from "../db/client";
import { activeActions, equipment, inventory, players, stashes } from "../db/schema";
import { wornItems } from "./gear";
import { addItem } from "./grants";

// Moves everything a defeated player carries and wears, except tools, into a stash.
// Call it before the trip is deleted and the player is moved, because both decide where the stash lies.
export async function dropStash(tx: Tx, playerId: number, now: number): Promise<void> {
  const [player] = await tx.select().from(players).where(eq(players.id, playerId));
  if (!player) return;
  const [active] = await tx.select().from(activeActions).where(eq(activeActions.playerId, playerId));
  const carried = await tx.select().from(inventory).where(eq(inventory.playerId, playerId));
  const items = droppedOnDeath(carried, await wornItems(tx, playerId));
  if (items.length === 0) return;
  const locationId = stashPlace(player.locationId, active?.targetId ?? null);
  await tx.delete(equipment).where(eq(equipment.playerId, playerId));
  const ids = items.map((stack) => stack.itemId);
  await tx.delete(inventory).where(and(eq(inventory.playerId, playerId), inArray(inventory.itemId, ids)));
  await tx.insert(stashes).values({ playerId, locationId, items, expiresAt: now + STASH_MS });
}

// Gives back every stash that lies at this location and has not expired. Returns the items.
export async function collectStashes(tx: Tx, playerId: number, locationId: string, now: number): Promise<ItemStack[]> {
  const rows = await tx
    .delete(stashes)
    .where(and(eq(stashes.playerId, playerId), eq(stashes.locationId, locationId), gt(stashes.expiresAt, now)))
    .returning({ items: stashes.items });
  const items = rows.flatMap((row) => row.items);
  for (const stack of items) await addItem(tx, playerId, stack.itemId, stack.qty);
  return items;
}
