import crypto from "node:crypto";
import { rest } from "./client.js";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";

export function verifyWebhook(rawBody: Buffer, hmacHeader: string | undefined): boolean {
  if (!hmacHeader) return false;
  const digest = crypto
    .createHmac("sha256", config.apiSecret)
    .update(rawBody)
    .digest("base64");
  try {
    return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(hmacHeader));
  } catch {
    return false;
  }
}

const TOPICS = [
  "app/uninstalled",
  "orders/create",
  "orders/updated",
  "orders/cancelled",
  "products/create",
  "products/update",
  "products/delete",
  "customers/create",
  "customers/update",
  "inventory_levels/update",
];

export async function ensureWebhooks(): Promise<void> {
  const existing = await rest<{ webhooks: any[] }>("/webhooks.json");
  const existingTopics = new Set(existing.data.webhooks?.map((w) => w.topic) ?? []);
  const address = `${config.host}/webhooks`;
  for (const topic of TOPICS) {
    if (existingTopics.has(topic)) continue;
    try {
      await rest("/webhooks.json", {
        method: "POST",
        body: { webhook: { topic, address: `${address}/${topic.replace("/", "-")}`, format: "json" } },
      });
      logger.info({ topic }, "webhook registered");
    } catch (err) {
      logger.warn({ topic, err: (err as Error).message }, "webhook register failed");
    }
  }
}
