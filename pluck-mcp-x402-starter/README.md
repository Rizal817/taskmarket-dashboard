# Pluck MCP + x402 Starter

A clean, runnable, MIT-licensed starter for [Pluck](https://plucklive.com) — ecommerce & TikTok Shop APIs built for AI agents. Two ways in:

1. **MCP server** (Claude Code / Cursor / Codex) — official registry name `com.plucklive/pluck`.
2. **Zero-dependency Node agent script** calling Pluck's live `/api/v1/*` preview endpoints, with an x402 v2 (Base USDC) challenge inspector for the paid `/api/x402/*` endpoints.

> Built as an open-source example for a Pluck Taskmarket bounty.

Docs: [plucklive.com](https://plucklive.com) · [Pluck for AI Agents](https://plucklive.com/agents)

## 1. MCP install (Claude Code)

```bash
claude mcp add --transport http pluck https://plucklive.com/api/mcp
```

Claude Desktop / Cursor / Codex — paste into your MCP config (a ready copy is in [`.mcp.json`](.mcp.json)):

```json
{
  "mcpServers": {
    "pluck": {
      "url": "https://plucklive.com/api/mcp"
    }
  }
}
```

## 2. Node agent script

Requires Node >= 18. No dependencies, nothing to install.

```bash
node src/pluck.mjs demo        # URL-to-Markdown + SEO/GEO audit + TikTok hook score
node src/pluck.mjs markdown https://plucklive.com/for/skincare
node src/pluck.mjs shopify  https://plucklive.com/for/skincare
node src/pluck.mjs seo      https://plucklive.com/demo
node src/pluck.mjs stack    https://plucklive.com/demo
node src/pluck.mjs hook "Stop buying bitter matcha and look at this emerald foam" "Uji Matcha"
node src/pluck.mjs challenge   # inspect the x402 v2 payment challenge (never pays)
```

By default the script calls the free preview endpoints under `https://plucklive.com/api/v1/*`. Set `PLUCK_API_KEY` to call the paid `https://plucklive.com/api/x402/*` endpoints with an `x-pluck-key` header instead:

```bash
PLUCK_API_KEY=your-key node src/pluck.mjs markdown https://example.com/product
```

Without a key, paid endpoints answer with an x402 v2 challenge (Base USDC, `eip155:8453`). The `challenge` command decodes that challenge so you can see the exact price, asset, and payee before wiring up any payment client — it makes no payment.

## Real sample output

Captured live from `node src/pluck.mjs demo` against plucklive.com (full copy in [`examples/sample-output.json`](examples/sample-output.json)):

```json
{
  "page": {
    "url": "https://plucklive.com/for/skincare",
    "title": "Pluck for Skincare & Serums | Interactive AI TikTok Shop Host"
  },
  "seoAudit": {
    "url": "https://plucklive.com/demo",
    "seoGeoScore": 72,
    "grade": "C"
  },
  "hookScore": {
    "score": 2.04,
    "verdict": "strong",
    "engine": "gemini-decision-1",
    "latencyMs": 147
  }
}
```

## Endpoints used

| Command | Preview endpoint | Paid x402 endpoint | Price |
| --- | --- | --- | --- |
| `markdown` | `GET /api/v1/url-markdown?url=...` | `GET /api/x402/url-markdown` | $0.002 |
| `shopify` | `GET /api/v1/shopify-extract?url=...` | `GET /api/x402/shopify-extract` | $0.005 |
| `seo` | `GET /api/v1/seo-meta-audit?url=...` | `GET /api/x402/seo-meta-audit` | $0.005 |
| `stack` | `GET /api/v1/store-tech-stack?url=...` | `GET /api/x402/store-tech-stack` | $0.003 |
| `hook` | `GET /api/v1/score-hook?hook=...&product=...` | `GET /api/x402/score-hook` | $0.01 |

Full endpoint list and pricing: https://plucklive.com/agents

## License

MIT — see [LICENSE](LICENSE).
