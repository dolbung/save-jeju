CREATE TABLE IF NOT EXISTS "news_runs" (
  "slot" INTEGER PRIMARY KEY NOT NULL,
  "started" INTEGER NOT NULL,
  "completed" INTEGER,
  "summary" TEXT
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "headlines" (
  "href" TEXT PRIMARY KEY NOT NULL,
  "title" TEXT NOT NULL,
  "publisher" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "published" TEXT NOT NULL
);
