CREATE TABLE "fights" (
	"player_id" integer PRIMARY KEY NOT NULL,
	"enemy_id" text NOT NULL,
	"enemy_hp" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fights" ADD CONSTRAINT "fights_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;