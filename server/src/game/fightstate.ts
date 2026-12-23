import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import {
  critChance,
  enemyPower,
  fleeChance,
  gearBonus,
  getEnemy,
  maxHp,
  playerDefence,
  playerPower,
} from "../../../shared/src/index";
import type { FightInput } from "./fight";
import type { Tx } from "../db/client";
import { fights, players } from "../db/schema";
import { saveHp } from "./hp";
import { skillLevel } from "./grants";
import { wornItems } from "./gear";

export interface FightState {
  enemyId: string;
  enemyHp: number;
  playerHp: number;
  attributes: Record<string, number>;
  input: FightInput;
}

export async function loadFight(tx: Tx, playerId: number): Promise<FightState> {
  const [fightRow] = await tx
    .select()
    .from(fights)
    .where(eq(fights.playerId, playerId))
    .for("update");
  if (!fightRow) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "No fight" });
  }

  const [playerRow] = await tx
    .select()
    .from(players)
    .where(eq(players.id, playerId));
  if (!playerRow) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Player not found" });
  }

  const enemy = getEnemy(fightRow.enemyId);
  if (!enemy) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Enemy not found" });
  }

  const healthLevel = await skillLevel(tx, playerId, "health");
  const attackLevel = await skillLevel(tx, playerId, "attack");
  const defenceLevel = await skillLevel(tx, playerId, "defence");
  const strengthLevel = await skillLevel(tx, playerId, "strength");

  const attributes = playerRow.attributes;
  const resilience = attributes.resilience ?? 10;
  const might = attributes.might ?? 10;
  const perception = attributes.perception ?? 10;
  const agility = attributes.agility ?? 10;

  const playerMaxHp = maxHp(healthLevel, resilience);
  const gear = gearBonus(await wornItems(tx, playerId), attributes.tech ?? 10);
  const playerPowerVal = playerPower(attackLevel, strengthLevel, might) + gear.attack;
  const playerDefenceVal = playerDefence(defenceLevel, resilience) + gear.defence;
  const enemyPowerVal = enemyPower(enemy);
  const critChanceVal = critChance(perception);
  const fleeChanceVal = fleeChance(agility);

  const input: FightInput = {
    playerHp: playerRow.hp,
    playerMaxHp,
    enemyHp: fightRow.enemyHp,
    playerPower: playerPowerVal,
    playerDefence: playerDefenceVal,
    enemyPower: enemyPowerVal,
    enemyDefence: enemy.defence,
    critChance: critChanceVal,
    fleeChance: fleeChanceVal,
  };

  return {
    enemyId: fightRow.enemyId,
    enemyHp: fightRow.enemyHp,
    playerHp: playerRow.hp,
    attributes,
    input,
  };
}

export async function saveFight(
  tx: Tx,
  playerId: number,
  { playerHp, enemyHp }: { playerHp: number; enemyHp: number },
): Promise<void> {
  await saveHp(tx, playerId, playerHp, Date.now());
  await tx.update(fights).set({ enemyHp }).where(eq(fights.playerId, playerId));
}
