import { describe, test, expect } from "vitest";
import { maxHp, playerPower, playerDefence, enemyPower } from "./combat";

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
