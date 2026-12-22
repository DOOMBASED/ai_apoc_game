export const ATTRIBUTE_IDS = [
  "might",
  "agility",
  "intellect",
  "tech",
  "perception",
  "resilience",
] as const;

export type AttributeId = (typeof ATTRIBUTE_IDS)[number];
