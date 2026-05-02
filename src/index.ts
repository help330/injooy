import express from "express";
import { config } from "./config.js";
import { logger } from "./lib/logger.js";
import {
  buildInstallUrl,
  exchangeCodeForToken,
  generateState,
  verifyHmac,
} from "./shopify/auth.js";
import { persistAccessToken, getAccessToken } from "./lib/tokenStore.js";
import { verifyWebhook } from "./shopify/webhooks.js";
import { scheduleHealthCheck, runHealthCheck } from "./jobs/tokenHealthCheck.js";
import { db } from "./db/client.js";

const app = express();

app.use("/webhooks", express.raw({ type: "application/json" }));
app.use((req, res, next) => {
  if (req.path.startsWith("/webhooks")) return next();
  return express.json()(req, res, next);
});

const stateStore = new Map<string, number>();

app.get("/health", (_req, res) => {
  res.json({ ok: true, hasToken: !!getAccessToken(), shop: config.shop });
});

app.get("/install", (_req, res) => {
  const state = generateState();
  stateStore.set(state, Date.now());
  res.redirect(buildInstallUrl(state));
});

app.get("/auth/callback", async (req, res) => {
  const query = req.query as Record<string, string>;
  const { state, code, shop, hmac } = query;

  if (!state || !stateStore.has(state)) {
    return res.status(400).send("Invalid state");
  }
  stateStore.delete(state);

  if (!hmac || !verifyHmac(query)) {
    return res.status(400).send("HMAC validation failed");
  }
  if (shop !== config.shop) {
    return res.status(400).send(`Shop mismatch: got ${shop}, expected ${config.shop}`);
  }
  if (!code) return res.status(400).send("Missing code");

  try {
    const token = await exchangeCodeForToken(code);
    persistAccessToken(token.access_token, token.scope);
    logger.info({ scope: token.scope }, "Access token saved to .env");
    res.send(`
      <h1>✅ App installed</h1>
      <p>Access token saved to .env. You can close this tab.</p>
      <p>Scopes: <code>${token.scope}</code></p>
    `);
  } catch (err) {
    logger.error({ err: (err as Error).message }, "OAuth exchange failed");
    res.status(500).send(`OAuth failed: ${(err as Error).message}`);
  }
});

app.post("/webhooks/:topic", (req, res) => {
  const hmac = req.get("x-shopify-hmac-sha256");
  const raw = req.body as Buffer;
  if (!verifyWebhook(raw, hmac)) {
    logger.warn({ topic: req.params.topic }, "Invalid webhook HMAC");
    return res.status(401).send("invalid hmac");
  }
  let payload: any = {};
  try {
    payload = JSON.parse(raw.toString("utf8"));
  } catch {
    /* keep as raw */
  }
  logger.info({ topic: req.params.topic, id: payload.id }, "webhook received");

  if (req.params.topic === "app-uninstalled") {
    logger.error("APP UNINSTALLED — token is now invalid");
    db.prepare(
      "INSERT INTO health_checks (ok, error) VALUES (0, 'app_uninstalled')",
    ).run();
  }

  res.status(200).send("ok");
});

app.get("/", (_req, res) => {
  const token = getAccessToken();
  res.send(`
    <h1>Injooy · Shopify integration</h1>
    <p>Shop: <code>${config.shop}</code></p>
    <p>Token: ${token ? "✅ present" : "❌ missing"}</p>
    ${token ? "" : `<p><a href="/install">Install / Authorize app</a></p>`}
  `);
});

const port = config.port;
app.listen(port, () => {
  logger.info({ port, shop: config.shop }, "Server listening");
  if (getAccessToken()) {
    runHealthCheck().catch(() => {});
    scheduleHealthCheck();
  } else {
    logger.warn(
      `No token yet. Open ${config.host}/install in your browser to authorize the app.`,
    );
  }
});
