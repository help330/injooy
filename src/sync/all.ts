import { logger } from "../lib/logger.js";
import { syncProducts } from "./products.js";
import { syncOrders } from "./orders.js";
import { syncCustomers } from "./customers.js";
import { syncLocations } from "./locations.js";
import { syncInventory } from "./inventory.js";

export async function syncAll(): Promise<void> {
  logger.info("Starting full sync");
  const steps: Array<[string, () => Promise<number>]> = [
    ["locations", syncLocations],
    ["products", syncProducts],
    ["customers", syncCustomers],
    ["orders", syncOrders],
    ["inventory", syncInventory],
  ];
  for (const [name, fn] of steps) {
    const t0 = Date.now();
    try {
      const count = await fn();
      logger.info({ resource: name, count, ms: Date.now() - t0 }, "sync done");
    } catch (err) {
      logger.error({ resource: name, err: (err as Error).message }, "sync failed");
    }
  }
  logger.info("Full sync complete");
}
