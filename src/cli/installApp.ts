import express from "express";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";
import {
  buildInstallUrl,
  exchangeCodeForToken,
  generateState,
  verifyHmac,
} from "../shopify/auth.js";
import { persistAccessToken } from "../lib/tokenStore.js";

const state = generateState();
const installUrl = buildInstallUrl(state);

const app = express();

app.get("/auth/callback", async (req, res) => {
  const query = req.query as Record<string, string>;
  if (query.state !== state) return res.status(400).send("bad state");
  if (!verifyHmac(query)) return res.status(400).send("bad hmac");
  if (query.shop !== config.shop) return res.status(400).send("shop mismatch");
  if (!query.code) return res.status(400).send("missing code");
  try {
    const token = await exchangeCodeForToken(query.code);
    persistAccessToken(token.access_token, token.scope);
    res.send(
      `<h1>✅ Token captured</h1><p>Scopes: <code>${token.scope}</code></p><p>You can close this tab.</p>`,
    );
    logger.info({ scope: token.scope }, "Token saved. Shutting down installer.");
    setTimeout(() => process.exit(0), 1000);
  } catch (err) {
    res.status(500).send((err as Error).message);
    logger.error({ err: (err as Error).message }, "exchange failed");
    setTimeout(() => process.exit(1), 1000);
  }
});

app.listen(config.port, () => {
  logger.info("=".repeat(70));
  logger.info("Shopify install server is running.");
  logger.info(`Open this URL in your browser to authorize the app:`);
  logger.info("");
  logger.info(installUrl);
  logger.info("");
  logger.info(
    `(Make sure ${config.redirectUri} is in your app's Allowed redirection URLs in Shopify Partners.)`,
  );
  logger.info("=".repeat(70));
});
