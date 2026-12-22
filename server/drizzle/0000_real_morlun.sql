CREATE TABLE "active_actions" (
	"player_id" integer PRIMARY KEY NOT NULL,
	"action_id" text NOT NULL,
	"target_id" text,
	"trip" jsonb,
	"started_at" bigint NOT NULL,
	"ends_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "encounter_log" (
	"player_id" integer NOT NULL,
	"encounter_id" text NOT NULL,
	CONSTRAINT "encounter_log_player_id_encounter_id_pk" PRIMARY KEY("player_id","encounter_id")
);
--> statement-breakpoint
CREATE TABLE "inventory" (
	"player_id" integer NOT NULL,
	"item_id" text NOT NULL,
	"qty" bigint DEFAULT 0 NOT NULL,
	CONSTRAINT "inventory_player_id_item_id_pk" PRIMARY KEY("player_id","item_id")
);
--> statement-breakpoint
CREATE TABLE "players" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"token" text NOT NULL,
	"location_id" text NOT NULL,
	"attributes" jsonb NOT NULL,
	"last_seen_at" bigint DEFAULT 0 NOT NULL,
	CONSTRAINT "players_name_unique" UNIQUE("name"),
	CONSTRAINT "players_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"player_id" integer NOT NULL,
	"skill" text NOT NULL,
	"xp" bigint DEFAULT 0 NOT NULL,
	CONSTRAINT "skills_player_id_skill_pk" PRIMARY KEY("player_id","skill")
);
--> statement-breakpoint
ALTER TABLE "active_actions" ADD CONSTRAINT "active_actions_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "encounter_log" ADD CONSTRAINT "encounter_log_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skills" ADD CONSTRAINT "skills_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;