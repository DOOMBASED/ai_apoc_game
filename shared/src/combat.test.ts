import { describe, test, expect } from "vitest";
import { maxHp, playerPower, playerDefence, enemyPower, fleeChance, healAmount, critChance } from "./combat";

describe("maxHp", () => {
  test("maxHp(1, 10) === 20", () => {
    expect(maxHp(1, 10)).toBe(20);
  });

  test("maxHp(3, 10) === 30", () => {
    expect(maxHp(3, 10)).toBe(30);
  });

  test("maxHp(1, 15) === 26", () => {
    expect(maxHp(1, 15)).toBe(26);
  });

  test("maxHp(1, 8) === 17", () => {
    expect(maxHp(1, 8)).toBe(17);
  });

  test("maxHp(1, 0) === 10 (minimum)", () => {
    expect(maxHp(1, 0)).toBe(10);
  });
});

describe("playerPower", () => {
  test("playerPower(1, 1, 10) === 2", () => {
    expect(playerPower(1, 1, 10)).toBe(2);
  });

  test("playerPower(1, 1, 15) === 4", () => {
    expect(playerPower(1, 1, 15)).toBe(4);
  });

  test("playerPower(1, 1, 8) === 1", () => {
    expect(playerPower(1, 1, 8)).toBe(1);
  });

  test("playerPower(1, 1, 0) === 1", () => {
    expect(playerPower(1, 1, 0)).toBe(1);
  });
});

describe("playerDefence", () => {
  test("playerDefence(1, 10) === 1", () => {
    expect(playerDefence(1, 10)).toBe(1);
  });

  test("playerDefence(1, 15) === 3", () => {
    expect(playerDefence(1, 15)).toBe(3);
  });

  test("playerDefence(1, 8) === 0", () => {
    expect(playerDefence(1, 8)).toBe(0);
  });
});

describe("enemyPower", () => {
  test("enemyPower({ attack: 5, strength: 3 }) === 8", () => {
    expect(enemyPower({ attack: 5, strength: 3 })).toBe(8);
  });
});

describe("fleeChance", () => {
  test("fleeChance(10) === 0.6", () => {
    expect(fleeChance(10)).toBe(0.6);
  });

  test("fleeChance(15) === 0.8", () => {
    expect(fleeChance(15)).toBe(0.8);
  });

  test("fleeChance(8) === 0.5", () => {
    expect(fleeChance(8)).toBe(0.5);
  });

  test("fleeChance(0) === 0.1", () => {
    expect(fleeChance(0)).toBe(0.1);
  });

  test("fleeChance(30) === 0.95", () => {
    expect(fleeChance(30)).toBe(0.95);
  });
});

describe("healAmount", () => {
  test("healAmount(10, 10) === 10", () => {
    expect(healAmount(10, 10)).toBe(10);
  });

  test("healAmount(10, 15) === 12", () => {
    expect(healAmount(10, 15)).toBe(12);
  });

  test("healAmount(10, 8) === 9", () => {
    expect(healAmount(10, 8)).toBe(9);
  });

  test("healAmount(0, 10) === 1", () => {
    expect(healAmount(0, 10)).toBe(1);
  });
});

describe("critChance", () => {
  test("critChance(10) === 0", () => {
    expect(critChance(10)).toBe(0);
  });

  test("critChance(15) === 0.2", () => {
    expect(critChance(15)).toBe(0.2);
  });

  test("critChance(8) === 0", () => {
    expect(critChance(8)).toBe(0);
  });

  test("critChance(30) === 0.5", () => {
    expect(critChance(30)).toBe(0.5);
  });
});
