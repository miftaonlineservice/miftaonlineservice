CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  altphone TEXT,
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  map_url TEXT,
  connection_type TEXT NOT NULL,
  package_name TEXT NOT NULL,
  router TEXT NOT NULL,
  onu TEXT NOT NULL,
  preferred_time TEXT,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
