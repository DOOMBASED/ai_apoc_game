import { describe, test, expect } from "vitest";
import type { ItemStack, LootEntry } from "./types";
import { maxHp, playerPower, playerDefence, enemyPower, fleeChance, healAmount, critChance, damage, heal, rollLoot, restDurationMs, restedHp, regenHp } from "./combat";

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

describe("damage", () => {
  test("damage(10, 3, 1.0) === 9", () => {
    expect(damage(10, 3, 1.0)).toBe(9);
  });

  test("damage(5, 10, 0.5) === 1 (minimum)", () => {
    expect(damage(5, 10, 0.5)).toBe(1);
  });

  test("damage(10, 0, 1.5) === 15", () => {
    expect(damage(10, 0, 1.5)).toBe(15);
  });
});

describe("heal", () => {
  test("heal(50, 100, 20) === 70", () => {
    expect(heal(50, 100, 20)).toBe(70);
  });

  test("heal(90, 100, 20) === 100 (capped at maxHp)", () => {
    expect(heal(90, 100, 20)).toBe(100);
  });
});

describe("rollLoot", () => {
  const entries: LootEntry[] = [
    { itemId: "scrap", chance: 1, min: 1, max: 3 },
    { itemId: "metal_ore", chance: 0, min: 1, max: 2 },
    { itemId: "steel_bar", chance: 1, min: 1, max: 3 },
  ];

  test("chance 1 always drops, chance 0 never drops", () => {
    const rolls: number[][] = [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]];
    const result = rollLoot(entries, rolls);
    expect(result).toHaveLength(2);
    expect(result[0].itemId).toBe("scrap");
    expect(result[1].itemId).toBe("steel_bar");
  });

  test("quantity at top of range: min 1, max 3, qtyRoll 0.99 gives 3", () => {
    const rolls: number[][] = [[0.5, 0.99], [0.5, 0.5], [0.5, 0.99]];
    const result = rollLoot(entries, rolls);
    expect(result[0].qty).toBe(3);
    expect(result[1].qty).toBe(3);
  });
});

describe("restDurationMs", () => {
  test("full-hp player rests 0 ms", () => {
    expect(restDurationMs(100, 100)).toBe(0);
  });

  test("missing 5 hp rests 50000 ms", () => {
    expect(restDurationMs(95, 100)).toBe(50000);
  });

  test("hp above maxHp rests 0 ms", () => {
    expect(restDurationMs(110, 100)).toBe(0);
  });
});

describe("restedHp", () => {
  test("50000 ms left gives 15 hp", () => {
    expect(restedHp(20, 50000)).toBe(15);
  });

  test("40001 ms left gives 15 hp", () => {
    expect(restedHp(20, 40001)).toBe(15);
  });

  test("40000 ms left gives 16 hp", () => {
    expect(restedHp(20, 40000)).toBe(16);
  });

  test("1 ms left gives 19 hp", () => {
    expect(restedHp(20, 1)).toBe(19);
  });

  test("0 ms left gives 20 hp", () => {
    expect(restedHp(20, 0)).toBe(20);
  });

  test("negative ms left gives 20 hp", () => {
    expect(restedHp(20, -500)).toBe(20);
  });
});

describe("regenHp", () => {
  test("119999 ms gives +0 hp", () => {
    expect(regenHp(95, 100, 119999)).toBe(95);
  });

  test("120000 ms gives +1 hp", () => {
    expect(regenHp(95, 100, 120000)).toBe(96);
  });

  test("a long time stops at maxHp", () => {
    expect(regenHp(95, 100, 600000)).toBe(100);
  });

  test("negative elapsed time changes nothing", () => {
    expect(regenHp(95, 100, -5000)).toBe(95);
  });
});
