import { describe, expect, test } from "vitest";
import {
  typingMood,
  planTyping,
  TYPING_PACES,
  TypingMood,
} from "./typing";

describe("typingMood", () => {
  test("fighting and pending together give tense", () => {
    expect(typingMood({ fighting: true, pending: true })).toBe("tense");
  });
  test("only pending gives uneasy", () => {
    expect(typingMood({ fighting: false, pending: true })).toBe("uneasy");
  });
  test("neither gives calm", () => {
    expect(typingMood({ fighting: false, pending: false })).toBe("calm");
  });
});

describe("planTyping", () => {
  test("empty text gives empty list", () => {
    const steps = planTyping("", TYPING_PACES.calm, () => 0);
    expect(steps).toEqual([]);
  });

  test("calm pace: one step per character, every waitMs is 30, last shown is text", () => {
    const text = "You finish resting.";
    const steps = planTyping(text, TYPING_PACES.calm, () => 0);
    expect(steps.length).toBe(text.length);
    for (const step of steps) {
      expect(step.waitMs).toBe(30);
    }
    expect(steps[steps.length - 1].shown).toBe(text);
  });

  test("tense pace with random always 0.99: no typos, one step per character", () => {
    const text = "You finish resting.";
    const steps = planTyping(text, TYPING_PACES.tense, () => 0.99);
    expect(steps.length).toBe(text.length);
    expect(steps[steps.length - 1].shown).toBe(text);
  });

  test("tense pace with 'attack' and random always 0: first five shown and last shown", () => {
    const text = "attack";
    const steps = planTyping(text, TYPING_PACES.tense, () => 0);
    expect(steps[0].shown).toBe("a");
    expect(steps[1].shown).toBe("ar");
    expect(steps[2].shown).toBe("a");
    expect(steps[3].shown).toBe("at");
    expect(steps[4].shown).toBe("atr");
    expect(steps[steps.length - 1].shown).toBe("attack");
  });

  test("tense pace with '+12 345' and random always 0: one step per character", () => {
    const text = "+12 345";
    const steps = planTyping(text, TYPING_PACES.tense, () => 0);
    expect(steps.length).toBe(text.length);
    expect(steps[steps.length - 1].shown).toBe(text);
  });

  test.each(["calm", "uneasy", "tense"] as TypingMood[])(
    "%s mood: 200 plans of 'You are ambushed! +3 Scrap' always resolve correctly",
    (mood) => {
      let seed = 42;
      const seededRandom = () => {
        seed = (seed * 1664525 + 1013904223) & 0xffffffff;
        return (seed >>> 0) / 0x100000000;
      };
      const text = "You are ambushed! +3 Scrap";
      for (let run = 0; run < 200; run++) {
        seed = 42 + run;
        const steps = planTyping(text, TYPING_PACES[mood], seededRandom);
        expect(steps[steps.length - 1].shown).toBe(text);
        for (const step of steps) {
          expect(step.shown.length).toBeLessThanOrEqual(text.length);
        }
        for (let i = 1; i < steps.length; i++) {
          if (steps[i].shown.length < steps[i - 1].shown.length) {
            expect(text.startsWith(steps[i - 1].shown)).toBe(false);
          }
        }
      }
    }
  );
});
