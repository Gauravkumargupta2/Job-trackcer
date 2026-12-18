import { Pool, types } from "pg";

// Return DATE columns as plain "YYYY-MM-DD" strings (no timezone shifts)
types.setTypeParser(1082, (v: string) => v);

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS applications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  location TEXT,
  job_url TEXT,
  source TEXT,
  salary TEXT,
  status TEXT NOT NULL DEFAULT 'Applied',
  applied_date DATE,
  follow_up_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_applications_user ON applications(user_id);

CREATE TABLE IF NOT EXISTS status_history (
  id SERIAL PRIMARY KEY,
  application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_history_app ON status_history(application_id);
`;

const g = globalThis as unknown as { _pool?: Pool; _ready?: Promise<void> };

function createPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  const local = /localhost|127\.0\.0\.1/.test(url);
  return new Pool({
    connectionString: url,
    ssl: local ? false : { rejectUnauthorized: false },
    max: 5,
  });
}

/** Returns a shared pool and creates the tables on first use. */
export async function getDb(): Promise<Pool> {
  if (!g._pool) g._pool = createPool();
  if (!g._ready) {
    g._ready = g._pool
      .query(SCHEMA)
      .then(() => undefined)
      .catch((e) => {
        g._ready = undefined;
        throw e;
      });
  }
  await g._ready;
  return g._pool;
}
