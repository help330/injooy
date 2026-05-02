import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const ENV_PATH = resolve(process.cwd(), ".env");

export function persistAccessToken(token: string, scopes: string): void {
  if (!existsSync(ENV_PATH)) {
    throw new Error(".env file not found at " + ENV_PATH);
  }
  let content = readFileSync(ENV_PATH, "utf8");

  const upsert = (key: string, value: string) => {
    const re = new RegExp(`^${key}=.*$`, "m");
    const line = `${key}=${value}`;
    if (re.test(content)) {
      content = content.replace(re, line);
    } else {
      content += (content.endsWith("\n") ? "" : "\n") + line + "\n";
    }
  };

  upsert("SHOPIFY_ACCESS_TOKEN", token);
  upsert("SHOPIFY_GRANTED_SCOPES", scopes);
  upsert("SHOPIFY_TOKEN_ISSUED_AT", new Date().toISOString());
  writeFileSync(ENV_PATH, content, { mode: 0o600 });
  process.env.SHOPIFY_ACCESS_TOKEN = token;
}

export function getAccessToken(): string {
  return process.env.SHOPIFY_ACCESS_TOKEN ?? "";
}
