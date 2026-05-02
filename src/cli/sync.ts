import { logger } from "../lib/logger.js";
import { syncProducts } from "../sync/products.js";
import { syncOrders } from "../sync/orders.js";
import { syncCustomers } from "../sync/customers.js";
import { syncLocations } from "../sync/locations.js";
import { syncInventory } from "../sync/inventory.js";

const which = process.argv[2];
const map: Record<string, () => Promise<number>> = {
  products: syncProducts,
  orders: syncOrders,
  customers: syncCustomers,
  locations: syncLocations,
  inventory: syncInventory,
};

const fn = which ? map[which] : undefined;
if (!fn) {
  logger.error({ available: Object.keys(map) }, "unknown resource");
  process.exit(1);
}

fn()
  .then((count) => {
    logger.info({ resource: which, count }, "sync done");
    process.exit(0);
  })
  .catch((err) => {
    logger.error({ err: err.message }, "sync failed");
    process.exit(1);
  });
