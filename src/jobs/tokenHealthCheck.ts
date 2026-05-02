import cron from "node-cron";
import { shopInfo } from "../shopify/client.js";
import { db } from "../db/client.js";
import { logger } from "../lib/logger.js";
import { config } from "../config.js";
import { getAccessToken } from "../lib/tokenStore.js";

const recordCheck = db.prepare(`
  INSERT INTO health_checks (ok, shop_name, granted_scopes, error)
  VALUES (?, ?, ?, ?)
`);

export async function runHealthCheck(): Promise<boolean> {
  if (!getAccessToken()) {
    logger.warn("No access token present; skipping health check");
    recordCheck.run(0, null, null, "no_token");
    return false;
  }
  try {
    const shop = await shopInfo();
    const scopes = process.env.SHOPIFY_GRANTED_SCOPES ?? "";
    recordCheck.run(1, shop?.name ?? null, scopes, null);
    logger.info({ shop: shop?.name, plan: shop?.plan_display_name }, "token healthy");
    return true;
  } catch (err) {
    const msg = (err as Error).message;
    recordCheck.run(0, null, null, msg);
    logger.error({ err: msg }, "TOKEN HEALTH CHECK FAILED — re-auth required");
    return false;
  }
}

export function scheduleHealthCheck(): cron.ScheduledTask {
  logger.info({ schedule: config.healthCheckCron }, "Scheduling token health check");
  return cron.schedule(config.healthCheckCron, () => {
    runHealthCheck().catch((err) => logger.error({ err }, "health check threw"));
  });
}
