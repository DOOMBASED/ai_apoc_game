import { registry } from "../types";
import type { ProductDef } from "../types";

// Used by the monetization steps in docs/roadmap.md. Prices are real money, in US cents.
export const PRODUCTS = registry<ProductDef>()({
  supporter_pass: { kind: "subscription", priceUsdCents: 499 },
  portrait_pack_1: { kind: "cosmetic", priceUsdCents: 299 },
  queue_slot_1: { kind: "convenience", priceUsdCents: 199 },
});

export type ProductId = keyof typeof PRODUCTS;
