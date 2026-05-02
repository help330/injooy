import { rest } from "../shopify/client.js";
import { db, startSyncRun, finishSyncRun } from "../db/client.js";
import { logger } from "../lib/logger.js";

const upsert = db.prepare(`
  INSERT INTO locations (id, name, address1, city, country_code, active, raw)
  VALUES (@id, @name, @address1, @city, @country_code, @active, @raw)
  ON CONFLICT(id) DO UPDATE SET
    name=excluded.name, address1=excluded.address1, city=excluded.city,
    country_code=excluded.country_code, active=excluded.active, raw=excluded.raw
`);

export async function syncLocations(): Promise<number> {
  const runId = startSyncRun("locations");
  try {
    const res = await rest<{ locations: any[] }>("/locations.json");
    const list = res.data.locations ?? [];
    const tx = db.transaction(() => {
      for (const l of list) {
        upsert.run({
          id: l.id,
          name: l.name,
          address1: l.address1,
          city: l.city,
          country_code: l.country_code,
          active: l.active ? 1 : 0,
          raw: JSON.stringify(l),
        });
      }
    });
    tx();
    logger.info({ count: list.length }, "synced locations");
    finishSyncRun(runId, list.length);
    return list.length;
  } catch (err) {
    finishSyncRun(runId, 0, (err as Error).message);
    throw err;
  }
}
