CREATE TABLE "game_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scores" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scores_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"session_id" uuid NOT NULL,
	"player_name" text NOT NULL,
	"score" integer NOT NULL,
	"lines" integer NOT NULL,
	"level" integer NOT NULL,
	"duration_ms" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "scores_session_id_unique" UNIQUE("session_id"),
	CONSTRAINT "player_name_is_three_letters" CHECK ("scores"."player_name" ~ '^[A-Z]{3}$'),
	CONSTRAINT "numbers_make_sense" CHECK ("scores"."score" > 0 and "scores"."lines" > 0 and "scores"."level" > 0 and "scores"."duration_ms" > 0)
);
--> statement-breakpoint
ALTER TABLE "scores" ADD CONSTRAINT "scores_session_id_game_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."game_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "scores_ranking" ON "scores" USING btree ("score" DESC NULLS LAST,"created_at");