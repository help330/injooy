import crypto from "node:crypto";
import { request } from "undici";
import { config } from "../config.js";

export function buildInstallUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: config.apiKey,
    scope: config.scopes,
    redirect_uri: config.redirectUri,
    state,
    "grant_options[]": "",
  });
  return `https://${config.shop}/admin/oauth/authorize?${params.toString()}`;
}

export function generateState(): string {
  return crypto.randomBytes(24).toString("hex");
}

export function verifyHmac(query: Record<string, string>): boolean {
  const { hmac, signature: _sig, ...rest } = query;
  if (!hmac) return false;
  const message = Object.keys(rest)
    .sort()
    .map((k) => `${k}=${rest[k]}`)
    .join("&");
  const digest = crypto
    .createHmac("sha256", config.apiSecret)
    .update(message)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(hmac));
  } catch {
    return false;
  }
}

export interface TokenResponse {
  access_token: string;
  scope: string;
}

export async function exchangeCodeForToken(code: string): Promise<TokenResponse> {
  const url = `https://${config.shop}/admin/oauth/access_token`;
  const res = await request(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      client_id: config.apiKey,
      client_secret: config.apiSecret,
      code,
    }),
  });
  if (res.statusCode !== 200) {
    const body = await res.body.text();
    throw new Error(`Token exchange failed (${res.statusCode}): ${body}`);
  }
  return (await res.body.json()) as TokenResponse;
}
