import { ATTRIBUTE_IDS } from "./content/attributes";

export const BASE_SCORE = 8;
export const POINTS_TO_SPEND = 20;
export const MAX_START_SCORE = 15;

export function attributeModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

// Returns an error message, or null when the scores are a legal starting build.
export function validatePointBuy(scores: Record<string, number>): string | null {
  const keys = Object.keys(scores);
  if (keys.length !== ATTRIBUTE_IDS.length || !ATTRIBUTE_IDS.every((id) => Object.hasOwn(scores, id))) {
    return "Unknown or missing attributes";
  }
  let spent = 0;
  for (const id of ATTRIBUTE_IDS) {
    const score = scores[id];
    if (score === undefined || !Number.isInteger(score)) return "Scores must be whole numbers";
    if (score < BASE_SCORE || score > MAX_START_SCORE) return "Score out of range";
    spent += score - BASE_SCORE;
  }
  return spent === POINTS_TO_SPEND ? null : `Spend exactly ${POINTS_TO_SPEND} points`;
}
