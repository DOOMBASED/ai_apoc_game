import { attributeModifier } from "./attributes";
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
};
