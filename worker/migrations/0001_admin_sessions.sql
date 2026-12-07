CREATE TABLE IF NOT EXISTS admin_sessions (
  owner_id TEXT PRIMARY KEY NOT NULL,
  session_hash TEXT NOT NULL UNIQUE,
  ciphertext TEXT NOT NULL,
  expires_at INTEGER NOT NULL
) STRICT;
