import { paginate } from "../shopify/client.js";
import { db, startSyncRun, finishSyncRun } from "../db/client.js";
import { logger } from "../lib/logger.js";

const upsertProduct = db.prepare(`
  INSERT INTO products (id, title, vendor, product_type, status, handle, tags, created_at, updated_at, published_at, raw, synced_at)
  VALUES (@id, @title, @vendor, @product_type, @status, @handle, @tags, @created_at, @updated_at, @published_at, @raw, datetime('now'))
  ON CONFLICT(id) DO UPDATE SET
    title=excluded.title, vendor=excluded.vendor, product_type=excluded.product_type,
    status=excluded.status, handle=excluded.handle, tags=excluded.tags,
    updated_at=excluded.updated_at, published_at=excluded.published_at,
    raw=excluded.raw, synced_at=datetime('now')
`);

const upsertVariant = db.prepare(`
  INSERT INTO variants (id, product_id, sku, title, price, inventory_quantity, inventory_item_id, raw)
  VALUES (@id, @product_id, @sku, @title, @price, @inventory_quantity, @inventory_item_id, @raw)
  ON CONFLICT(id) DO UPDATE SET
    sku=excluded.sku, title=excluded.title, price=excluded.price,
    inventory_quantity=excluded.inventory_quantity,
    inventory_item_id=excluded.inventory_item_id, raw=excluded.raw
`);

export async function syncProducts(): Promise<number> {
  const runId = startSyncRun("products");
  let total = 0;
  try {
    for await (const batch of paginate<any>("/products.json", (d) => d.products ?? [])) {
      const tx = db.transaction((items: any[]) => {
        for (const p of items) {
          upsertProduct.run({
            id: p.id,
            title: p.title,
            vendor: p.vendor,
            product_type: p.product_type,
            status: p.status,
            handle: p.handle,
            tags: p.tags,
            created_at: p.created_at,
            updated_at: p.updated_at,
            published_at: p.published_at,
            raw: JSON.stringify(p),
          });
          for (const v of p.variants ?? []) {
            upsertVariant.run({
              id: v.id,
              product_id: p.id,
              sku: v.sku,
              title: v.title,
              price: Number(v.price ?? 0),
              inventory_quantity: v.inventory_quantity ?? 0,
              inventory_item_id: v.inventory_item_id,
              raw: JSON.stringify(v),
            });
          }
        }
      });
      tx(batch);
      total += batch.length;
      logger.info({ batch: batch.length, total }, "synced products batch");
    }
    finishSyncRun(runId, total);
    return total;
  } catch (err) {
    finishSyncRun(runId, total, (err as Error).message);
    throw err;
  }
}
