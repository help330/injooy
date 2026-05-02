import { paginate } from "../shopify/client.js";
import { db, startSyncRun, finishSyncRun } from "../db/client.js";
import { logger } from "../lib/logger.js";

const upsert = db.prepare(`
  INSERT INTO customers (id, email, first_name, last_name, phone, orders_count, total_spent, country, created_at, raw, synced_at)
  VALUES (@id, @email, @first_name, @last_name, @phone, @orders_count, @total_spent, @country, @created_at, @raw, datetime('now'))
  ON CONFLICT(id) DO UPDATE SET
    email=excluded.email, first_name=excluded.first_name, last_name=excluded.last_name,
    phone=excluded.phone, orders_count=excluded.orders_count, total_spent=excluded.total_spent,
    country=excluded.country, raw=excluded.raw, synced_at=datetime('now')
`);

export async function syncCustomers(): Promise<number> {
  const runId = startSyncRun("customers");
  let total = 0;
  try {
    for await (const batch of paginate<any>("/customers.json", (d) => d.customers ?? [])) {
      const tx = db.transaction((items: any[]) => {
        for (const c of items) {
          upsert.run({
            id: c.id,
            email: c.email,
            first_name: c.first_name,
            last_name: c.last_name,
            phone: c.phone,
            orders_count: c.orders_count ?? 0,
            total_spent: Number(c.total_spent ?? 0),
            country: c.default_address?.country_code ?? null,
            created_at: c.created_at,
            raw: JSON.stringify(c),
          });
        }
      });
      tx(batch);
      total += batch.length;
      logger.info({ batch: batch.length, total }, "synced customers batch");
    }
    finishSyncRun(runId, total);
    return total;
  } catch (err) {
    finishSyncRun(runId, total, (err as Error).message);
    throw err;
  }
}
