import { describe, expect, it } from "vitest";
import { CRIT_MULTIPLIER } from "../../../shared/src/index";
import { nextFight } from "./fight";
import type { FightInput, FightRolls } from "./fight";

// ── Base data ──────────────────────────────────────────────────────

const fight: FightInput = {
  playerHp: 20,
  playerMaxHp: 20,
  enemyHp: 20,
  playerPower: 5,
  playerDefence: 2,
  enemyPower: 4,
  enemyDefence: 1,
  critChance: 0.3,
  fleeChance: 0.5,
};

const rolls: FightRolls = {
  player: 1,
  enemy: 1,
  crit: 0.9,
  flee: 0.9,
};

// ── Tests ──────────────────────────────────────────────────────────

describe("nextFight", () => {
  it("attack: normal hit, ongoing", () => {
    const result = nextFight(fight, { type: "attack" }, rolls);
    expect(result.enemyHp).toBe(15);
    expect(result.playerHp).toBe(17);
    expect(result.outcome).toBe("ongoing");
    expect(result.crit).toBe(false);
  });

  it("attack: critical hit, ongoing", () => {
    const result = nextFight(
      fight,
      { type: "attack" },
      { ...rolls, crit: 0.1 },
    );
    expect(result.enemyHp).toBe(10);
    expect(result.playerHp).toBe(17);
    expect(result.outcome).toBe("ongoing");
    expect(result.crit).toBe(true);
    // Sanity: CRIT_MULTIPLIER must be 2 for enemyHp 10
    expect(CRIT_MULTIPLIER).toBe(2);
  });

  it("attack: kills enemy, won", () => {
    const result = nextFight(
      { ...fight, enemyHp: 5 },
      { type: "attack" },
      rolls,
    );
    expect(result.enemyHp).toBe(0);
    expect(result.playerHp).toBe(20);
    expect(result.outcome).toBe("won");
  });

  it("attack: player dies, lost", () => {
    const result = nextFight(
      { ...fight, playerHp: 3 },
      { type: "attack" },
      rolls,
    );
    expect(result.enemyHp).toBe(15);
    expect(result.playerHp).toBe(0);
    expect(result.outcome).toBe("lost");
  });

  it("eat: heals and survives enemy counter", () => {
    const result = nextFight(
      { ...fight, playerHp: 10 },
      { type: "eat", heal: 5 },
      rolls,
    );
    expect(result.playerHp).toBe(12);
    expect(result.enemyHp).toBe(20);
    expect(result.outcome).toBe("ongoing");
  });

  it("eat: heals to cap then takes counter hit", () => {
    const result = nextFight(
      { ...fight, playerHp: 18 },
      { type: "eat", heal: 10 },
      rolls,
    );
    // heal(18, 20, 10) → 20 (capped), then enemy hits for 3 → 17
    expect(result.playerHp).toBe(17);
    expect(result.enemyHp).toBe(20);
    expect(result.outcome).toBe("ongoing");
  });

  it("flee: succeeds when roll < chance", () => {
    const result = nextFight(
      fight,
      { type: "flee" },
      { ...rolls, flee: 0.3 },
    );
    expect(result.outcome).toBe("fled");
    expect(result.playerHp).toBe(20);
    expect(result.enemyHp).toBe(20);
  });

  it("flee: fails when roll > chance, ongoing", () => {
    const result = nextFight(
      fight,
      { type: "flee" },
      { ...rolls, flee: 0.6 },
    );
    expect(result.outcome).toBe("ongoing");
    expect(result.playerHp).toBe(17);
    expect(result.enemyHp).toBe(20);
  });

  it("flee: fails when roll === chance, ongoing", () => {
    const result = nextFight(
      fight,
      { type: "flee" },
      { ...rolls, flee: 0.5 },
    );
    expect(result.outcome).toBe("ongoing");
    expect(result.playerHp).toBe(17);
  });

  it("flee: fails when roll > chance, player dies", () => {
    const result = nextFight(
      { ...fight, playerHp: 3 },
      { type: "flee" },
      { ...rolls, flee: 0.6 },
    );
    expect(result.outcome).toBe("lost");
    expect(result.playerHp).toBe(0);
  });
});
