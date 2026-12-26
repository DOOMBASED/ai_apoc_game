import { CRIT_MULTIPLIER, damage, heal } from "../../../shared/src/index";

// ── Types ──────────────────────────────────────────────────────────

export interface FightInput {
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  playerPower: number;
  playerDefence: number;
  enemyPower: number;
  enemyDefence: number;
  critChance: number;
  fleeChance: number;
}

export type FightAction = { type: "attack" } | { type: "eat"; heal: number } | { type: "flee" };

export interface FightRolls {
  player: number;
  enemy: number;
  crit: number;
  flee: number;
}

export interface FightResult {
  playerHp: number;
  enemyHp: number;
  outcome: "ongoing" | "won" | "lost" | "fled";
  crit: boolean;
  dealt: number;
  taken: number;
  healed: number;
}

// ── Helpers ────────────────────────────────────────────────────────

/** Enemy strikes back. Returns updated playerHp and outcome. */
function enemyHitsBack(
  playerHp: number,
  enemyPower: number,
  playerDefence: number,
  enemyRoll: number,
): { playerHp: number; outcome: "ongoing" | "lost" } {
  const dmg = damage(enemyPower, playerDefence, enemyRoll);
  const newHp = Math.max(0, playerHp - dmg);
  return {
    playerHp: newHp,
    outcome: newHp === 0 ? "lost" : "ongoing",
  };
}

// ── Main ───────────────────────────────────────────────────────────

export function nextFight(
  fight: FightInput,
  action: FightAction,
  rolls: FightRolls,
): FightResult {
  let { playerHp, enemyHp } = fight;
  let crit = false;

  if (action.type === "attack") {
    const isCrit = rolls.crit < fight.critChance;
    if (isCrit) {
      crit = true;
    }
    const power = isCrit ? fight.playerPower * CRIT_MULTIPLIER : fight.playerPower;
    const dmg = damage(power, fight.enemyDefence, rolls.player);
    const dealt = Math.min(dmg, enemyHp);
    enemyHp = Math.max(0, enemyHp - dmg);

    if (enemyHp === 0) {
      return { playerHp, enemyHp, outcome: "won", crit, dealt, taken: 0, healed: 0 };
    }

    const playerHpBefore = playerHp;
    const result = enemyHitsBack(playerHp, fight.enemyPower, fight.playerDefence, rolls.enemy);
    playerHp = result.playerHp;
    const taken = playerHpBefore - playerHp;
    return { playerHp, enemyHp, outcome: result.outcome, crit, dealt, taken, healed: 0 };
  }

  if (action.type === "eat") {
    const playerHpBefore = playerHp;
    playerHp = heal(playerHp, fight.playerMaxHp, action.heal);
    const healed = playerHp - playerHpBefore;
    const hpAfterHeal = playerHp;
    const result = enemyHitsBack(playerHp, fight.enemyPower, fight.playerDefence, rolls.enemy);
    playerHp = result.playerHp;
    const taken = hpAfterHeal - playerHp;
    return { playerHp, enemyHp, outcome: result.outcome, crit: false, dealt: 0, taken, healed };
  }

  // flee
  if (rolls.flee < fight.fleeChance) {
    return { playerHp, enemyHp, outcome: "fled", crit: false, dealt: 0, taken: 0, healed: 0 };
  }

  // failed flee — enemy gets a free hit
  const playerHpBefore = playerHp;
  const result2 = enemyHitsBack(playerHp, fight.enemyPower, fight.playerDefence, rolls.enemy);
  playerHp = result2.playerHp;
  return { playerHp, enemyHp, outcome: result2.outcome, crit: false, dealt: 0, taken: playerHpBefore - playerHp, healed: 0 };
}
