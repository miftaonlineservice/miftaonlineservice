CREATE TABLE IF NOT EXISTS packages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  speed_mbps REAL NOT NULL,
  price_bdt INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO packages (name, speed_mbps, price_bdt, active, sort_order)
SELECT '40 Mbps', 40, 525, 1, 1
WHERE NOT EXISTS (SELECT 1 FROM packages);

INSERT INTO packages (name, speed_mbps, price_bdt, active, sort_order)
SELECT '50 Mbps', 50, 683, 1, 2
WHERE NOT EXISTS (SELECT 1 FROM packages);

INSERT INTO packages (name, speed_mbps, price_bdt, active, sort_order)
SELECT '60 Mbps', 60, 840, 1, 3
WHERE NOT EXISTS (SELECT 1 FROM packages WHERE name = '60 Mbps');
