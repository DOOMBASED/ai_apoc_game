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

  it("attack: normal hit reports dealt, taken, healed", () => {
    const result = nextFight(fight, { type: "attack" }, rolls);
    expect(result.dealt).toBe(5);
    expect(result.taken).toBe(3);
    expect(result.healed).toBe(0);
  });

  it("attack: critical hit reports dealt, taken, healed", () => {
    const result = nextFight(
      fight,
      { type: "attack" },
      { ...rolls, crit: 0.1 },
    );
    expect(result.dealt).toBe(10);
    expect(result.taken).toBe(3);
    expect(result.healed).toBe(0);
  });

  it("attack: enemyHp 3, dealt 3, taken 0, outcome won", () => {
    const result = nextFight(
      { ...fight, enemyHp: 3 },
      { type: "attack" },
      rolls,
    );
    expect(result.dealt).toBe(3);
    expect(result.taken).toBe(0);
    expect(result.healed).toBe(0);
    expect(result.outcome).toBe("won");
  });

  it("attack: playerHp 3, taken 3, outcome lost", () => {
    const result = nextFight(
      { ...fight, playerHp: 3 },
      { type: "attack" },
      rolls,
    );
    expect(result.dealt).toBe(5);
    expect(result.taken).toBe(3);
    expect(result.healed).toBe(0);
    expect(result.outcome).toBe("lost");
  });

  it("attack: playerHp 2, taken 2, outcome lost", () => {
    const result = nextFight(
      { ...fight, playerHp: 2 },
      { type: "attack" },
      rolls,
    );
    expect(result.dealt).toBe(5);
    expect(result.taken).toBe(2);
    expect(result.healed).toBe(0);
    expect(result.outcome).toBe("lost");
  });

  it("eat: playerHp 10, heal 5, healed 5, taken 3, dealt 0", () => {
    const result = nextFight(
      { ...fight, playerHp: 10 },
      { type: "eat", heal: 5 },
      rolls,
    );
    expect(result.dealt).toBe(0);
    expect(result.taken).toBe(3);
    expect(result.healed).toBe(5);
  });

  it("eat: playerHp 18, heal 10, healed 2, taken 3, dealt 0", () => {
    const result = nextFight(
      { ...fight, playerHp: 18 },
      { type: "eat", heal: 10 },
      rolls,
    );
    expect(result.dealt).toBe(0);
    expect(result.taken).toBe(3);
    expect(result.healed).toBe(2);
  });

  it("flee: successful, all zero", () => {
    const result = nextFight(
      fight,
      { type: "flee" },
      { ...rolls, flee: 0.3 },
    );
    expect(result.dealt).toBe(0);
    expect(result.taken).toBe(0);
    expect(result.healed).toBe(0);
  });

  it("flee: failed, taken 3, dealt 0, healed 0", () => {
    const result = nextFight(
      fight,
      { type: "flee" },
      { ...rolls, flee: 0.6 },
    );
    expect(result.dealt).toBe(0);
    expect(result.taken).toBe(3);
    expect(result.healed).toBe(0);
  });
});
