export type TypingMood = "calm" | "uneasy" | "tense";

export interface TypingPace {
  charMs: number;
  jitter: number;
  typoChance: number;
  pauseMs: number;
  keyGapMs: number;
}

export const TYPING_PACES: Record<TypingMood, TypingPace> = {
  calm: { charMs: 30, jitter: 0, typoChance: 0, pauseMs: 0, keyGapMs: 90 },
  uneasy: { charMs: 20, jitter: 0.3, typoChance: 0.03, pauseMs: 180, keyGapMs: 65 },
  tense: { charMs: 12, jitter: 0.6, typoChance: 0.08, pauseMs: 120, keyGapMs: 45 },
};

export const BACKSPACE_MS = 45;
export const MAX_TYPOS = 3;

export interface TypingStep {
  shown: string;
  waitMs: number;
  key: boolean;
}

export function typingMood(state: { fighting: boolean; pending: boolean }): TypingMood {
  if (state.fighting) return "tense";
  if (state.pending) return "uneasy";
  return "calm";
}

// Keyboard rows for typo neighbour lookup
const ROWS = [
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm",
];

function getNeighbour(char: string, r: number): string {
  const lower = char.toLowerCase();
  for (const row of ROWS) {
    const idx = row.indexOf(lower);
    if (idx !== -1) {
      const left = idx > 0 ? row[idx - 1] : null;
      const right = idx < row.length - 1 ? row[idx + 1] : null;
      let target: string;
      if (r < 0.5) {
        target = left ?? right!;
      } else {
        target = right ?? left!;
      }
      return char === char.toUpperCase() ? target.toUpperCase() : target;
    }
  }
  return lower;
}

export function planTyping(text: string, pace: TypingPace, random: () => number): TypingStep[] {
  if (text.length === 0) return [];

  const steps: TypingStep[] = [];
  let typos = 0;
  let cumulativeWait = 0;
  let lastKeyCumulativeWait = 0;

  function addStep(shown: string, waitMs: number, key: boolean): void {
    cumulativeWait += waitMs;
    if (key) lastKeyCumulativeWait = cumulativeWait;
    steps.push({ shown, waitMs, key });
  }

  function charWaitMs(): number {
    return pace.charMs * (1 + pace.jitter * (2 * random() - 1));
  }

  function shouldKey(): boolean {
    if (steps.length === 0) return true;
    return cumulativeWait - lastKeyCumulativeWait >= pace.keyGapMs;
  }

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const isLetter = /[a-zA-Z]/.test(ch);
    const isFirst = i === 0;
    const canTypo = isLetter && !isFirst && typos < MAX_TYPOS;
    const isTypo = canTypo && random() < pace.typoChance;

    if (isTypo) {
      const wrongChar = getNeighbour(ch, random());
      const wait = charWaitMs();
      const key = ch !== " " && shouldKey();
      addStep(text.slice(0, i) + wrongChar, wait, key);
      typos++;

      // Type Math.floor(random() * 3) correct chars ahead
      const numExtra = Math.floor(random() * 3);
      let extraTyped = 0;
      for (let j = 0; j < numExtra; j++) {
        const targetIdx = i + 1 + j;
        if (targetIdx >= text.length) break;
        extraTyped++;
        const wait2 = charWaitMs();
        const key2 = text[targetIdx] !== " " && shouldKey();
        addStep(text.slice(0, i) + wrongChar + text.slice(i + 1, targetIdx + 1), wait2, key2);
      }

      // Backspace until wrong letter is gone (wrongChar + all extra chars)
      const totalBackspaces = extraTyped + 1;
      for (let b = 0; b < totalBackspaces; b++) {
        const wait3 = b === 0 ? pace.pauseMs : BACKSPACE_MS;
        // Rebuild shown by removing from the end
        const prevShown = steps[steps.length - 1].shown;
        addStep(prevShown.slice(0, -1), wait3, true);
      }

      // Type the correct character
      const wait4 = charWaitMs();
      const key4 = ch !== " " && shouldKey();
      addStep(text.slice(0, i + 1), wait4, key4);
    } else {
      // Normal character
      const wait = charWaitMs();
      const key = ch !== " " && shouldKey();
      addStep(text.slice(0, i + 1), wait, key);
    }
  }

  return steps;
}
