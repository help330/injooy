import "dotenv/config";

function required(key: string): string {
  const v = process.env[key];
  if (!v || v.trim() === "") {
    throw new Error(`Missing required env var: ${key}`);
  }
  return v;
}

function optional(key: string, fallback: string): string {
  const v = process.env[key];
  return v && v.trim() !== "" ? v : fallback;
}

export const config = {
  shop: required("SHOPIFY_SHOP"),
  apiKey: required("SHOPIFY_API_KEY"),
  apiSecret: required("SHOPIFY_API_SECRET"),
  apiVersion: optional("SHOPIFY_API_VERSION", "2025-01"),
  scopes: required("SHOPIFY_SCOPES"),
  redirectUri: optional("SHOPIFY_REDIRECT_URI", "http://localhost:3000/auth/callback"),
  host: optional("HOST", "http://localhost:3000"),
  port: Number(optional("PORT", "3000")),
  dbPath: optional("DB_PATH", "./data/shopify.db"),
  logLevel: optional("LOG_LEVEL", "info"),
  healthCheckCron: optional("HEALTH_CHECK_CRON", "0 */23 * * *"),
  accessToken: process.env.SHOPIFY_ACCESS_TOKEN ?? "",
};

export function shopUrl(path: string): string {
  return `https://${config.shop}/admin/api/${config.apiVersion}${path}`;
}
