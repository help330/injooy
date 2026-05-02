import { request, type Dispatcher } from "undici";
import { config, shopUrl } from "../config.js";
import { getAccessToken } from "../lib/tokenStore.js";
import { logger } from "../lib/logger.js";

type HttpMethod = Dispatcher.HttpMethod;

export interface RestResponse<T> {
  data: T;
  headers: Record<string, string>;
  nextPageInfo: string | null;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function parseLinkHeader(link: string | undefined): string | null {
  if (!link) return null;
  const m = link.match(/<([^>]+)>;\s*rel="next"/);
  if (!m) return null;
  try {
    const url = new URL(m[1]!);
    return url.searchParams.get("page_info");
  } catch {
    return null;
  }
}

export async function rest<T = unknown>(
  path: string,
  init: { method?: HttpMethod; query?: Record<string, string | number | undefined>; body?: unknown } = {},
): Promise<RestResponse<T>> {
  const token = getAccessToken();
  if (!token) throw new Error("No access token. Run `npm run install-app` first.");

  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(init.query ?? {})) {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  }
  const url = shopUrl(path) + (qs.toString() ? `?${qs.toString()}` : "");

  let attempt = 0;
  while (true) {
    attempt++;
    const res = await request(url, {
      method: init.method ?? "GET",
      headers: {
        "X-Shopify-Access-Token": token,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });

    const headers = Object.fromEntries(
      Object.entries(res.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : String(v)]),
    );

    if (res.statusCode === 429) {
      const retryAfter = Number(headers["retry-after"] ?? "2") * 1000;
      logger.warn({ retryAfter, attempt }, "Rate limited, backing off");
      await sleep(retryAfter);
      continue;
    }

    if (res.statusCode >= 500 && attempt < 5) {
      const wait = 2 ** attempt * 250;
      logger.warn({ status: res.statusCode, attempt, wait }, "Server error, retrying");
      await sleep(wait);
      continue;
    }

    if (res.statusCode === 401) {
      throw new Error("Unauthorized: token may have been revoked. Re-run install-app.");
    }

    if (res.statusCode >= 400) {
      const body = await res.body.text();
      throw new Error(`Shopify API ${res.statusCode}: ${body}`);
    }

    const data = (await res.body.json()) as T;
    return {
      data,
      headers,
      nextPageInfo: parseLinkHeader(headers["link"]),
    };
  }
}

export async function* paginate<T>(
  path: string,
  pickList: (data: any) => T[],
  extraQuery: Record<string, string | number | undefined> = {},
  limit = 250,
): AsyncGenerator<T[]> {
  let pageInfo: string | null = null;
  do {
    const query: Record<string, string | number | undefined> = pageInfo
      ? { limit, page_info: pageInfo }
      : { limit, ...extraQuery };
    const res = await rest<any>(path, { query });
    const items = pickList(res.data);
    if (items.length) yield items;
    pageInfo = res.nextPageInfo;
    if (pageInfo) await sleep(120);
  } while (pageInfo);
}

export async function shopInfo(): Promise<any> {
  const res = await rest<{ shop: any }>("/shop.json");
  return res.data.shop;
}

export { config };
