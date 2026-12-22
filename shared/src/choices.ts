import { attributeModifier } from "./attributes";
import { getEncounter } from "./lookup";
import type { Outcome } from "./types";

export interface ChoiceResult {
  success: boolean;
  outcome: Outcome;
}

// Returns null for an unknown encounter or choice. A check is a d20 plus the attribute modifier.
export function resolveChoice(
  encounterId: string,
  choiceId: string,
  attributes: Record<string, number>,
  rand: () => number,
): ChoiceResult | null {
  const choice = getEncounter(encounterId)?.choices.find((c) => c.id === choiceId);
  if (!choice) return null;
  if (!choice.check) return { success: true, outcome: choice.success };
  const score = attributes[choice.check.attribute] ?? 10;
  const total = Math.floor(rand() * 20) + 1 + attributeModifier(score);
  if (total >= choice.check.difficulty) return { success: true, outcome: choice.success };
  return { success: false, outcome: choice.failure ?? {} };
}
