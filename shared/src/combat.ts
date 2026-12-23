import { attributeModifier } from "./attributes";
import type { ItemStack, LootEntry } from "./types";
import {
  BASE_MAX_HP,
  CRIT_MULTIPLIER,
  CRIT_MAX,
  CRIT_PER_PERCEPTION_MOD,
  FLEE_BASE,
  FLEE_DELAY_MS,
  FLEE_MAX,
  FLEE_MIN,
  FLEE_PER_AGILITY_MOD,
  HEAL_PER_INTELLECT_MOD,
  HP_PER_LEVEL,
  HP_PER_RESILIENCE_MOD,
  MIN_HEAL,
  MIN_MAX_HP,
  MIN_POWER,
  XP_DEFENCE_SHARE,
  XP_HEALTH_SHARE,
  REST_MS_PER_HP,
  REGEN_MS_PER_HP,
} from "./combat-config";

export function maxHp(healthLevel: number, resilience: number): number {
  return Math.max(
    MIN_MAX_HP,
    BASE_MAX_HP + HP_PER_LEVEL * (healthLevel - 1) + HP_PER_RESILIENCE_MOD * attributeModifier(resilience),
  );
}

export function playerPower(attackLevel: number, strengthLevel: number, might: number): number {
  return Math.max(MIN_POWER, attackLevel + strengthLevel + attributeModifier(might));
}

export function playerDefence(defenceLevel: number, resilience: number): number {
  return Math.max(0, defenceLevel + attributeModifier(resilience));
}

export function enemyPower(enemy: { attack: number; strength: number }): number {
  return enemy.attack + enemy.strength;
}

export {
  CRIT_MULTIPLIER,
  CRIT_MAX,
  CRIT_PER_PERCEPTION_MOD,
  FLEE_BASE,
  FLEE_DELAY_MS,
  FLEE_MAX,
  FLEE_MIN,
  FLEE_PER_AGILITY_MOD,
  HEAL_PER_INTELLECT_MOD,
  MIN_HEAL,
  MIN_POWER,
  XP_DEFENCE_SHARE,
  XP_HEALTH_SHARE,
  REGEN_MS_PER_HP,
};

export function fleeChance(agility: number): number {
  return Math.min(FLEE_MAX, Math.max(FLEE_MIN, FLEE_BASE + FLEE_PER_AGILITY_MOD * attributeModifier(agility)));
}

export function healAmount(baseHeal: number, intellect: number): number {
  return Math.max(MIN_HEAL, Math.round(baseHeal * (1 + HEAL_PER_INTELLECT_MOD * attributeModifier(intellect))));
}

export function critChance(perception: number): number {
  return Math.min(CRIT_MAX, Math.max(0, CRIT_PER_PERCEPTION_MOD * attributeModifier(perception)));
}

export function damage(power: number, defence: number, roll: number): number {
  return Math.max(1, Math.floor(power * roll) - Math.floor(defence / 2));
}

export function heal(hp: number, maxHp: number, amount: number): number {
  return Math.min(maxHp, hp + amount);
}

export function rollLoot(entries: LootEntry[], rolls: number[][]): ItemStack[] {
  const result: ItemStack[] = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const [dropRoll, qtyRoll] = rolls[i];
    if (dropRoll < entry.chance) {
      const qty = entry.min + Math.floor(qtyRoll * (entry.max - entry.min + 1));
      result.push({ itemId: entry.itemId, qty });
    }
  }
  return result;
}

export function restDurationMs(hp: number, maxHp: number): number {
  return Math.max(0, maxHp - hp) * REST_MS_PER_HP;
}

export function regenHp(hp: number, maxHp: number, elapsedMs: number): number {
  return Math.min(maxHp, hp + Math.floor(Math.max(0, elapsedMs) / REGEN_MS_PER_HP));
}
