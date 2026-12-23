import { pgTable, serial, text, integer, bigint, jsonb, primaryKey } from "drizzle-orm/pg-core";
import type { ItemStack, TripState } from "../../../shared/src/types";

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  token: text("token").notNull().unique(),
  locationId: text("location_id").notNull(),
  attributes: jsonb("attributes").$type<Record<string, number>>().notNull(),
  hp: integer("hp").notNull().default(20),
  hpUpdatedAt: bigint("hp_updated_at", { mode: "number" }).notNull().default(0),
  // When the server last settled this player. The offline limit counts from here.
  lastSeenAt: bigint("last_seen_at", { mode: "number" }).notNull().default(0),
  credits: bigint("credits", { mode: "number" }).notNull().default(0),
});

export const skills = pgTable(
  "skills",
  {
    playerId: integer("player_id").notNull().references(() => players.id),
    skill: text("skill").notNull(),
    xp: bigint("xp", { mode: "number" }).notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.playerId, t.skill] })],
);

export const inventory = pgTable(
  "inventory",
  {
    playerId: integer("player_id").notNull().references(() => players.id),
    itemId: text("item_id").notNull(),
    qty: bigint("qty", { mode: "number" }).notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.playerId, t.itemId] })],
);

// One running action per player. The primary key enforces that.
// actionId is a content id, or "travel" with targetId set to the destination.
export const activeActions = pgTable("active_actions", {
  playerId: integer("player_id").primaryKey().references(() => players.id),
  actionId: text("action_id").notNull(),
  targetId: text("target_id"),
  trip: jsonb("trip").$type<TripState>(),
  startedAt: bigint("started_at", { mode: "number" }).notNull(),
  endsAt: bigint("ends_at", { mode: "number" }).notNull(),
});

// Encounters a player has resolved. Used to keep one-time encounters from repeating.
export const encounterLog = pgTable(
  "encounter_log",
  {
    playerId: integer("player_id").notNull().references(() => players.id),
    encounterId: text("encounter_id").notNull(),
  },
  (t) => [primaryKey({ columns: [t.playerId, t.encounterId] })],
);

// One active fight per player. The primary key enforces that.
export const fights = pgTable("fights", {
  playerId: integer("player_id").primaryKey().references(() => players.id),
  enemyId: text("enemy_id").notNull(),
  enemyHp: integer("enemy_hp").notNull(),
});

// What a player wears. One item per slot. Worn items are not in the inventory.
export const equipment = pgTable(
  "equipment",
  {
    playerId: integer("player_id").notNull().references(() => players.id),
    slot: text("slot").notNull(),
    itemId: text("item_id").notNull(),
  },
  (t) => [primaryKey({ columns: [t.playerId, t.slot] })],
);

// Items a defeated player left behind. They can be picked up until expiresAt.
export const stashes = pgTable("stashes", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull().references(() => players.id),
  locationId: text("location_id").notNull(),
  items: jsonb("items").$type<ItemStack[]>().notNull(),
  expiresAt: bigint("expires_at", { mode: "number" }).notNull(),
});
