CREATE TABLE documents (key TEXT PRIMARY KEY, collection TEXT NOT NULL, id TEXT NOT NULL, prova TEXT NOT NULL, value TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL, actor_id TEXT NOT NULL, actor_name TEXT NOT NULL, last_op TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX documents_prova ON documents(prova, collection);
--> statement-breakpoint
CREATE TABLE events (seq INTEGER PRIMARY KEY AUTOINCREMENT, record_key TEXT NOT NULL, collection TEXT NOT NULL, id TEXT NOT NULL, prova TEXT NOT NULL, value TEXT NOT NULL, version INTEGER NOT NULL, actor_id TEXT NOT NULL, actor_name TEXT NOT NULL, em INTEGER NOT NULL, op_id TEXT NOT NULL, fingerprint TEXT NOT NULL, UNIQUE(op_id, record_key));
--> statement-breakpoint
CREATE INDEX events_prova ON events(prova, seq);
--> statement-breakpoint
CREATE TABLE claims (prova TEXT PRIMARY KEY, owner_id TEXT NOT NULL, owner_name TEXT NOT NULL, token TEXT NOT NULL, until_ms INTEGER NOT NULL);
