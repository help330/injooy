import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { config } from "../config.js";

mkdirSync(dirname(config.dbPath), { recursive: true });

export const db = new Database(config.dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  title TEXT,
  vendor TEXT,
  product_type TEXT,
  status TEXT,
  handle TEXT,
  tags TEXT,
  created_at TEXT,
  updated_at TEXT,
  published_at TEXT,
  raw JSON NOT NULL,
  synced_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS variants (
  id INTEGER PRIMARY KEY,
  product_id INTEGER,
  sku TEXT,
  title TEXT,
  price REAL,
  inventory_quantity INTEGER,
  inventory_item_id INTEGER,
  raw JSON NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_variants_product ON variants(product_id);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  order_number INTEGER,
  email TEXT,
  total_price REAL,
  currency TEXT,
  financial_status TEXT,
  fulfillment_status TEXT,
  customer_id INTEGER,
  created_at TEXT,
  processed_at TEXT,
  cancelled_at TEXT,
  country_code TEXT,
  raw JSON NOT NULL,
  synced_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_country ON orders(country_code);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  orders_count INTEGER,
  total_spent REAL,
  country TEXT,
  created_at TEXT,
  raw JSON NOT NULL,
  synced_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);

CREATE TABLE IF NOT EXISTS inventory_levels (
  inventory_item_id INTEGER NOT NULL,
  location_id INTEGER NOT NULL,
  available INTEGER,
  updated_at TEXT,
  raw JSON NOT NULL,
  PRIMARY KEY (inventory_item_id, location_id)
);

CREATE TABLE IF NOT EXISTS locations (
  id INTEGER PRIMARY KEY,
  name TEXT,
  address1 TEXT,
  city TEXT,
  country_code TEXT,
  active INTEGER,
  raw JSON NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  resource TEXT NOT NULL,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  finished_at TEXT,
  count INTEGER DEFAULT 0,
  status TEXT,
  error TEXT
);

CREATE TABLE IF NOT EXISTS health_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  checked_at TEXT NOT NULL DEFAULT (datetime('now')),
  ok INTEGER NOT NULL,
  shop_name TEXT,
  granted_scopes TEXT,
  error TEXT
);
`;

db.exec(SCHEMA);

export function startSyncRun(resource: string): number {
  const stmt = db.prepare("INSERT INTO sync_runs (resource, status) VALUES (?, 'running')");
  const result = stmt.run(resource);
  return Number(result.lastInsertRowid);
}

export function finishSyncRun(id: number, count: number, error?: string): void {
  db.prepare(
    "UPDATE sync_runs SET finished_at = datetime('now'), count = ?, status = ?, error = ? WHERE id = ?",
  ).run(count, error ? "error" : "ok", error ?? null, id);
}
