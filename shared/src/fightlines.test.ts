import { describe, expect, it } from "vitest";
import { START_LOCATION } from "./start";
import { nameOf } from "./text";
import { fightLines, FightRound, LOW_HP_SHARE } from "./fightlines";

const enemy = "scrap_crawler";
const ENEMY = nameOf("enemies", enemy);
const PLACE = nameOf("locations", START_LOCATION);
const ITEM = "ration_pack";
const ITEM_NAME = nameOf("items", ITEM);
const r = () => 0;

function baseRound(overrides: Partial<FightRound> = {}): FightRound {
  return {
    outcome: "ongoing",
    crit: false,
    dealt: 0,
    taken: 0,
    healed: 0,
    playerHp: 0,
    enemyHp: 0,
    ...overrides,
  };
}

describe("fightlines", () => {
  it("attack, ongoing: hit + enemy counter with HP", () => {
    const round = baseRound({ dealt: 5, taken: 3, playerHp: 17, enemyHp: 5 });
    const lines = fightLines(enemy, { type: "attack" }, round, 20, r);
    expect(lines).toEqual([
      `You hit the ${ENEMY} for 5 damage. It has 5 HP left.`,
      `The ${ENEMY} bites you for 3 damage. You have 17 HP left.`,
    ]);
  });

  it("attack, ongoing, crit: Critical hit! prefix", () => {
    const round = baseRound({ dealt: 5, taken: 3, playerHp: 17, enemyHp: 5, crit: true });
    const lines = fightLines(enemy, { type: "attack" }, round, 20, r);
    expect(lines).toEqual([
      `Critical hit! You hit the ${ENEMY} for 5 damage. It has 5 HP left.`,
      `The ${ENEMY} bites you for 3 damage. You have 17 HP left.`,
    ]);
  });

  it("attack, won: hit without HP part + win line", () => {
    const round = baseRound({ dealt: 3, taken: 0, enemyHp: 0, outcome: "won" });
    const lines = fightLines(enemy, { type: "attack" }, round, 20, r);
    expect(lines).toEqual([
      `You hit the ${ENEMY} for 3 damage.`,
      `The ${ENEMY} goes down. You win.`,
    ]);
  });

  it("eat, ongoing: heal line + enemy counter", () => {
    const round = baseRound({ healed: 5, taken: 3, playerHp: 15 });
    const lines = fightLines(enemy, { type: "eat", itemId: ITEM }, round, 20, r);
    expect(lines).toEqual([
      `You use ${ITEM_NAME} and recover 5 HP.`,
      `The ${ENEMY} bites you for 3 damage. You have 15 HP left.`,
    ]);
  });

  it("eat, healed 0: does nothing line", () => {
    const round = baseRound({ healed: 0, taken: 3, playerHp: 15 });
    const lines = fightLines(enemy, { type: "eat", itemId: ITEM }, round, 20, r);
    expect(lines).toEqual([
      `You use ${ITEM_NAME}, but it does nothing for you.`,
      `The ${ENEMY} bites you for 3 damage. You have 15 HP left.`,
    ]);
  });

  it("flee, fled: exactly one line", () => {
    const round = baseRound({ outcome: "fled" });
    const lines = fightLines(enemy, { type: "flee" }, round, 20, r);
    expect(lines).toEqual([`You break away from the ${ENEMY} and get clear.`]);
  });

  it("flee, ongoing, taken: cuts you off + enemy hit", () => {
    const round = baseRound({ taken: 3, playerHp: 12 });
    const lines = fightLines(enemy, { type: "flee" }, round, 20, r);
    expect(lines).toEqual([
      `You try to run, but the ${ENEMY} cuts you off.`,
      `The ${ENEMY} bites you for 3 damage. You have 12 HP left.`,
    ]);
  });

  it("ongoing, playerHp 5 of 20: badly hurt line present", () => {
    const round = baseRound({ playerHp: 5 });
    const lines = fightLines(enemy, { type: "attack" }, round, 20, r);
    expect(lines[lines.length - 1]).toBe("You are badly hurt.");
  });

  it("ongoing, playerHp 6 of 20: badly hurt line absent", () => {
    const round = baseRound({ playerHp: 6 });
    const lines = fightLines(enemy, { type: "attack" }, round, 20, r);
    expect(lines).not.toContain("You are badly hurt.");
  });

  it("lost, playerHp 0: no HP left, no badly hurt, two defeat lines", () => {
    const round = baseRound({ taken: 5, playerHp: 0, outcome: "lost" });
    const lines = fightLines(enemy, { type: "attack" }, round, 20, r);
    expect(lines).toEqual([
      `You hit the ${ENEMY} for 0 damage.`,
      `The ${ENEMY} bites you for 5 damage.`,
      `You were defeated and wake up at ${PLACE}.`,
      "Anything you carried, except tools, was left behind.",
    ]);
  });

  it("unknown enemy id uses hits verb", () => {
    const round = baseRound({ taken: 3, playerHp: 15 });
    const lines = fightLines("unknown_foe", { type: "attack" }, round, 20, r);
    expect(lines[1]).toContain("hits");
  });
});
