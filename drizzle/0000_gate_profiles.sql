CREATE TABLE profiles (
  id TEXT PRIMARY KEY NOT NULL,
  platform_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  UNIQUE (platform_id, email)
);
--> statement-breakpoint
CREATE TABLE sessions (
  digest TEXT PRIMARY KEY NOT NULL,
  profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX sessions_expiry ON sessions(expires);
--> statement-breakpoint
CREATE TABLE progress (
  profile_id TEXT PRIMARY KEY NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  payload TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE login_limits (
  platform_id TEXT PRIMARY KEY NOT NULL,
  since INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
