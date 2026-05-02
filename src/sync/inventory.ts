import { rest } from "../shopify/client.js";
import { db, startSyncRun, finishSyncRun } from "../db/client.js";
import { logger } from "../lib/logger.js";

const upsert = db.prepare(`
  INSERT INTO inventory_levels (inventory_item_id, location_id, available, updated_at, raw)
  VALUES (@inventory_item_id, @location_id, @available, @updated_at, @raw)
  ON CONFLICT(inventory_item_id, location_id) DO UPDATE SET
    available=excluded.available, updated_at=excluded.updated_at, raw=excluded.raw
`);

export async function syncInventory(): Promise<number> {
  const runId = startSyncRun("inventory");
  let total = 0;
  try {
    const locs = db.prepare("SELECT id FROM locations WHERE active = 1").all() as { id: number }[];
    if (locs.length === 0) {
      logger.warn("No active locations cached. Run syncLocations first.");
      finishSyncRun(runId, 0);
      return 0;
    }
    for (const loc of locs) {
      let pageInfo: string | null = null;
      do {
        const query: Record<string, string | number> = {
          limit: 250,
          location_ids: loc.id,
        };
        if (pageInfo) query.page_info = pageInfo;
        const res = await rest<{ inventory_levels: any[] }>("/inventory_levels.json", { query });
        const levels = res.data.inventory_levels ?? [];
        const tx = db.transaction(() => {
          for (const l of levels) {
            upsert.run({
              inventory_item_id: l.inventory_item_id,
              location_id: l.location_id,
              available: l.available ?? 0,
              updated_at: l.updated_at,
              raw: JSON.stringify(l),
            });
          }
        });
        tx();
        total += levels.length;
        pageInfo = res.nextPageInfo;
      } while (pageInfo);
    }
    logger.info({ total }, "synced inventory levels");
    finishSyncRun(runId, total);
    return total;
  } catch (err) {
    finishSyncRun(runId, total, (err as Error).message);
    throw err;
  }
}
