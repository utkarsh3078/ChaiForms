ALTER TABLE "users" ALTER COLUMN "responses_refresh_seconds" SET DEFAULT 0;--> statement-breakpoint
-- Auto-refresh used to default to every 10 seconds. Switch accounts still on that old default
-- to off, so every user starts with auto-refresh off and turns it on themselves.
UPDATE "users" SET "responses_refresh_seconds" = 0 WHERE "responses_refresh_seconds" = 10;
