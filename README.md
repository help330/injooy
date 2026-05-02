# Injooy · Shopify Integration

Global dropshipping infrastructure: OAuth + full data sync + 23h token health-check
for `fdtcfm-y5.myshopify.com`.

## What this does

- Captures an Admin API access token via OAuth and writes it to `.env`
- Syncs **products, variants, orders, customers, locations, inventory** to a local SQLite DB
- Listens to webhooks (`orders/create`, `app/uninstalled`, etc.) over HTTPS
- Runs a cron job every 23 hours that validates the token is still healthy
  (Shopify offline tokens don't expire — but if the merchant uninstalls the app
  or rotates scopes, the token is revoked. The job records every check in
  `health_checks` table.)

## Prerequisites

In your Shopify Partner Dashboard, on the app `Injooy`:

1. **App URL**: `http://localhost:3000`
2. **Allowed redirection URLs**: `http://localhost:3000/auth/callback`
3. Make sure the requested scopes (see `.env`) match what's configured.

## Quickstart

```bash
npm install

# 1. Authorize the app (one-time)
npm run install-app
# → opens a server on :3000, prints an install URL.
#   Paste it in your browser, click "Install app", token gets written to .env.

# 2. Pull all data
npm run sync:all

# 3. Run the persistent server (webhooks + 23h health check)
npm run dev
```

## Individual sync commands

```bash
npm run sync:products
npm run sync:orders
npm run sync:customers
npm run sync:inventory
npm run health        # one-shot token health check
```

## Where the data lives

`./data/shopify.db` (SQLite, WAL mode). Tables:

- `products`, `variants`
- `orders`, `customers`
- `locations`, `inventory_levels`
- `sync_runs` (audit log of every sync)
- `health_checks` (audit log of every 23h check)

Each table also keeps the full raw payload in a `raw` JSON column so you never
lose fields you didn't model.

## Security

- `.env` is `.gitignore`-d. Never commit it.
- The `Client Secret` was leaked in chat once — rotate it in Shopify Partners
  → Apps → API credentials → "Rotate client secret".
- Webhook payloads are HMAC-verified using the API secret.
- `.env` is written with mode 0600.
