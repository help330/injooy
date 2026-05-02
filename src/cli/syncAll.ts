import { syncAll } from "../sync/all.js";
import { logger } from "../lib/logger.js";

syncAll()
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error({ err: err.message }, "syncAll failed");
    process.exit(1);
  });
