#!/usr/bin/env node
// Pluck starter agent — zero dependencies, Node >= 18 (built-in fetch).
//
// Default mode calls Pluck's free /api/v1/* preview endpoints.
// Set PLUCK_API_KEY to call the paid /api/x402/* endpoints with an
// `x-pluck-key` header instead (no per-call USDC payment needed then).
// Without a key you can still inspect the x402 v2 payment challenge
// with the `challenge` command — it never pays anything.

const BASE = process.env.PLUCK_BASE_URL || "https://plucklive.com";
const API_KEY = process.env.PLUCK_API_KEY || "";
const PREFIX = API_KEY ? "/api/x402" : "/api/v1";

async function pluck(path, params = {}) {
  const url = new URL(BASE + PREFIX + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, v);
  }
  const headers = { accept: "application/json" };
  if (API_KEY) headers["x-pluck-key"] = API_KEY;

  const res = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  if (!res.ok) {
    throw new Error(`Pluck ${path} -> HTTP ${res.status}: ${JSON.stringify(body).slice(0, 400)}`);
  }
  return body;
}

// Inspect (never pay) the x402 v2 challenge for a paid endpoint.
async function challenge(path = "/url-markdown", params = { url: "https://plucklive.com/for/skincare" }) {
  const url = new URL(BASE + "/api/x402" + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  const header = res.headers.get("payment-required");
  const decoded = header ? JSON.parse(Buffer.from(header, "base64").toString("utf8")) : null;
  return {
    httpStatus: res.status,
    endpoint: url.toString(),
    x402Version: decoded?.x402Version ?? null,
    accepts: decoded?.accepts ?? [],
    note: "Challenge inspected only — no payment was made.",
  };
}

const commands = {
  markdown: (a) => pluck("/url-markdown", { url: a[0] || "https://plucklive.com/for/skincare" }),
  shopify: (a) => pluck("/shopify-extract", { url: a[0] || "https://plucklive.com/for/skincare" }),
  seo: (a) => pluck("/seo-meta-audit", { url: a[0] || "https://plucklive.com/demo" }),
  stack: (a) => pluck("/store-tech-stack", { url: a[0] || "https://plucklive.com/demo" }),
  hook: (a) => pluck("/score-hook", {
    hook: a[0] || "Stop buying bitter matcha and look at this emerald foam",
    product: a[1] || "Uji Matcha",
  }),
  challenge: () => challenge(),
  async demo() {
    const [page, audit, hook] = await Promise.all([
      commands.markdown([]),
      commands.seo([]),
      commands.hook([]),
    ]);
    return {
      page: { url: page.url, title: page.title, headings: page.headings?.slice(0, 3) },
      seoAudit: { url: audit.url, seoGeoScore: audit.seoGeoScore, grade: audit.grade, fixes: audit.fixes },
      hookScore: hook,
    };
  },
};

const [cmd, ...args] = process.argv.slice(2);
if (!cmd || cmd === "--help" || cmd === "-h" || !commands[cmd]) {
  console.log(`Usage: node src/pluck.mjs <command> [args]

Commands:
  markdown [url]            URL -> clean Markdown + metadata (preview)
  shopify  [url]            Shopify/store product extract (preview)
  seo      [url]            SEO + AI/GEO readiness audit (preview)
  stack    [url]            Store tech-stack / pixel detector (preview)
  hook     "<hook>" [prod]  Score a 3-second TikTok hook (preview)
  challenge                 Inspect the x402 v2 payment challenge (never pays)
  demo                      Run markdown + seo + hook in one go

Env:
  PLUCK_API_KEY   If set, calls /api/x402/* with x-pluck-key instead of preview.
  PLUCK_BASE_URL  Override base URL (default https://plucklive.com).`);
  process.exit(cmd && !commands[cmd] ? 1 : 0);
}

try {
  const out = await commands[cmd](args);
  console.log(JSON.stringify(out, null, 2));
} catch (err) {
  console.error(String(err.message || err));
  process.exit(1);
}
