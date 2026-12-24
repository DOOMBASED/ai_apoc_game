CREATE TABLE "event_counts" (
	"player_id" integer NOT NULL,
	"key" text NOT NULL,
	"count" bigint DEFAULT 0 NOT NULL,
	CONSTRAINT "event_counts_player_id_key_pk" PRIMARY KEY("player_id","key")
);
--> statement-breakpoint
CREATE TABLE "player_achievements" (
	"player_id" integer NOT NULL,
	"achievement_id" text NOT NULL,
	CONSTRAINT "player_achievements_player_id_achievement_id_pk" PRIMARY KEY("player_id","achievement_id")
);
--> statement-breakpoint
CREATE TABLE "player_quests" (
	"player_id" integer NOT NULL,
	"quest_id" text NOT NULL,
	"status" text NOT NULL,
	"progress" jsonb NOT NULL,
	"day" text,
	CONSTRAINT "player_quests_player_id_quest_id_pk" PRIMARY KEY("player_id","quest_id")
);
--> statement-breakpoint
CREATE TABLE "spawns" (
	"player_id" integer NOT NULL,
	"location_id" text NOT NULL,
	"enemy_id" text NOT NULL,
	"remaining" integer NOT NULL,
	"updated_at" bigint NOT NULL,
	CONSTRAINT "spawns_player_id_location_id_enemy_id_pk" PRIMARY KEY("player_id","location_id","enemy_id")
);
--> statement-breakpoint
ALTER TABLE "event_counts" ADD CONSTRAINT "event_counts_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_achievements" ADD CONSTRAINT "player_achievements_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_quests" ADD CONSTRAINT "player_quests_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spawns" ADD CONSTRAINT "spawns_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;