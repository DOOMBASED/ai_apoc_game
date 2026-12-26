import { START_LOCATION } from "./start";
import { nameOf } from "./text";

export interface FightRound {
  outcome: "ongoing" | "won" | "lost" | "fled";
  crit: boolean;
  dealt: number;
  taken: number;
  healed: number;
  playerHp: number;
  enemyHp: number;
}

export type FightMove = { type: "attack" } | { type: "eat"; itemId: string } | { type: "flee" };

export const LOW_HP_SHARE = 0.25;

const ENEMY_VERBS: Record<string, string[]> = {
  scrap_crawler: ["bites", "slashes"],
  rogue_drone: ["shoots", "burns"],
  raider: ["hits", "cuts"],
  sentry_drone: ["shoots", "scorches"],
  substation_warden: ["slams", "shocks"],
};

function enemyVerb(enemyId: string, random: () => number): string {
  const verbs = ENEMY_VERBS[enemyId];
  if (!verbs) return "hits";
  return verbs[Math.floor(random() * verbs.length)];
}

export function fightLines(
  enemyId: string,
  move: FightMove,
  round: FightRound,
  playerMaxHp: number,
  random: () => number,
): string[] {
  const lines: string[] = [];
  const ENEMY = nameOf("enemies", enemyId);

  // ── Player move ──
  if (move.type === "attack") {
    const prefix = round.crit ? "Critical hit! " : "";
    const hitRoll = Math.floor(random() * 2);
    const base =
      hitRoll === 0
        ? `You hit the ${ENEMY} for ${round.dealt} damage.`
        : `Your attack strikes the ${ENEMY} for ${round.dealt} damage.`;
    let line = prefix + base;
    if (round.enemyHp > 0) {
      line += ` It has ${round.enemyHp} HP left.`;
    }
    lines.push(line);
  } else if (move.type === "eat") {
    const ITEM = nameOf("items", move.itemId);
    if (round.healed > 0) {
      lines.push(`You use ${ITEM} and recover ${round.healed} HP.`);
    } else {
      lines.push(`You use ${ITEM}, but it does nothing for you.`);
    }
  } else if (move.type === "flee") {
    if (round.outcome === "fled") {
      lines.push(`You break away from the ${ENEMY} and get clear.`);
    } else {
      lines.push(`You try to run, but the ${ENEMY} cuts you off.`);
    }
  }

  // ── Enemy counter ──
  if (round.taken > 0) {
    const verb = enemyVerb(enemyId, random);
    let line = `The ${ENEMY} ${verb} you for ${round.taken} damage.`;
    if (round.playerHp > 0) {
      line += ` You have ${round.playerHp} HP left.`;
    }
    lines.push(line);
  }

  // ── Low HP warning ──
  if (round.outcome === "ongoing" && round.playerHp <= playerMaxHp * LOW_HP_SHARE) {
    lines.push("You are badly hurt.");
  }

  // ── End state ──
  if (round.outcome === "won") {
    lines.push("The " + ENEMY + " goes down. You win.");
  } else if (round.outcome === "lost") {
    const PLACE = nameOf("locations", START_LOCATION);
    lines.push(`You were defeated and wake up at ${PLACE}.`);
    lines.push("Anything you carried, except tools, was left behind.");
  }

  return lines;
}
