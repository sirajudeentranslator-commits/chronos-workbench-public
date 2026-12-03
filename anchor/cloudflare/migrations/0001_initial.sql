CREATE TABLE IF NOT EXISTS anchor_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS checkpoints (
  workspace_id TEXT NOT NULL,
  log_id TEXT NOT NULL,
  seq INTEGER NOT NULL CHECK(seq > 0),
  event_hash TEXT NOT NULL CHECK(length(event_hash) = 64),
  previous_event_hash TEXT NOT NULL CHECK(length(previous_event_hash) = 64),
  payload TEXT NOT NULL,
  signature TEXT NOT NULL,
  PRIMARY KEY(workspace_id, log_id, seq)
);
CREATE INDEX IF NOT EXISTS checkpoints_latest ON checkpoints(workspace_id, log_id, seq DESC);
