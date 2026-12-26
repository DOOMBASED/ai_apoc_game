import type { ItemStack } from "./types";
import { nameOf } from "./text";

export function gainText(items: ItemStack[], xp: Record<string, number>): string {
  const parts: string[] = [];

  for (const item of items) {
    if (item.qty === 0) continue;
    parts.push(`${item.qty} ${nameOf("items", item.itemId)}`);
  }

  for (const [skillId, amount] of Object.entries(xp)) {
    if (amount === 0) continue;
    parts.push(`${amount} ${nameOf("skills", skillId)} xp`);
  }

  return parts.join(", ");
}
