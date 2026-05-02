import { paginate } from "../shopify/client.js";
import { db, startSyncRun, finishSyncRun } from "../db/client.js";
import { logger } from "../lib/logger.js";

const upsert = db.prepare(`
  INSERT INTO orders (id, order_number, email, total_price, currency, financial_status, fulfillment_status, customer_id, created_at, processed_at, cancelled_at, country_code, raw, synced_at)
  VALUES (@id, @order_number, @email, @total_price, @currency, @financial_status, @fulfillment_status, @customer_id, @created_at, @processed_at, @cancelled_at, @country_code, @raw, datetime('now'))
  ON CONFLICT(id) DO UPDATE SET
    email=excluded.email, total_price=excluded.total_price,
    financial_status=excluded.financial_status, fulfillment_status=excluded.fulfillment_status,
    cancelled_at=excluded.cancelled_at, raw=excluded.raw, synced_at=datetime('now')
`);

export async function syncOrders(): Promise<number> {
  const runId = startSyncRun("orders");
  let total = 0;
  try {
    for await (const batch of paginate<any>(
      "/orders.json",
      (d) => d.orders ?? [],
      { status: "any" },
    )) {
      const tx = db.transaction((items: any[]) => {
        for (const o of items) {
          upsert.run({
            id: o.id,
            order_number: o.order_number,
            email: o.email,
            total_price: Number(o.total_price ?? 0),
            currency: o.currency,
            financial_status: o.financial_status,
            fulfillment_status: o.fulfillment_status,
            customer_id: o.customer?.id ?? null,
            created_at: o.created_at,
            processed_at: o.processed_at,
            cancelled_at: o.cancelled_at,
            country_code: o.shipping_address?.country_code ?? o.billing_address?.country_code ?? null,
            raw: JSON.stringify(o),
          });
        }
      });
      tx(batch);
      total += batch.length;
      logger.info({ batch: batch.length, total }, "synced orders batch");
    }
    finishSyncRun(runId, total);
    return total;
  } catch (err) {
    finishSyncRun(runId, total, (err as Error).message);
    throw err;
  }
}
