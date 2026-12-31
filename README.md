# Nile Restaurant — AI chat on the visitor's own AI account + a real MCP server

**Live demo:** https://tensorpass-mcp-restaurant-demo.vercel.app
**MCP endpoint:** https://tensorpass-mcp-restaurant-demo.vercel.app/api/mcp
**Repository:** https://github.com/ahmedyousri008-creator/tensorpass-mcp-restaurant-demo


A small restaurant site with two halves that fit together:

1. **A menu site** (Next.js 15, React 19, Arabic RTL) with an AI chat panel built on
   TensorPass **AI Connect** (`@tensorpass/aiconnect` + `@tensorpass/aiconnect-react`).
   The answers run on the visitor's own ChatGPT / Claude / Gemini / OpenRouter account
   through AI Wallet. The site holds no provider key and pays nothing per answer.
2. **A real MCP server** on one Streamable HTTP endpoint, `/api/mcp`, that exposes the
   restaurant's own data as tools. The visitor's model calls those tools from the page.

## The tools (`/api/mcp`)

| Tool | What it returns | Annotations |
| --- | --- | --- |
| `list_facets` | Categories, dietary tags, price range, opening hours | `readOnlyHint: true`, `openWorldHint: false` |
| `search_menu` | Up to 25 dishes by free text (Arabic or English), category, tag or max price | `readOnlyHint: true` |
| `get_item` | One dish's full public record by slug | `readOnlyHint: true` |
| `check_table_availability` | Free tables for a date, time and party size | `readOnlyHint: true` |
| `place_order` | Creates an order for a table and returns the lines, total and order id | `readOnlyHint: false` (changes data) |

## The confirmation step

The chat panel is rendered with `approval="ask"`:

```tsx
<AiChatPanel system={SYSTEM} mcp="/api/mcp" approval="ask" ... />
```

With approval on, AI Connect shows the visitor a card with **Approve / Decline** before
any tool call that changes data. The four read tools carry `readOnlyHint: true` and run
without a card; `place_order` carries `readOnlyHint: false`, so it always stops at the
card first. A card left 10 minutes without an answer counts as declined. The same call
is also refused server-side when it names an unknown table or an unavailable dish.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

The MCP endpoint answers JSON-RPC directly, so it can be tested without a browser:

```bash
curl -s -X POST http://localhost:3000/api/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"curl","version":"1"}}}'

curl -s -X POST http://localhost:3000/api/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'

curl -s -X POST http://localhost:3000/api/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"place_order","arguments":{"table":3,"guest_name":"Ahmed","items":[{"slug":"mixed-grill","qty":2}]}}}'
```

## Server hardening

- **Origin validation** on every request, as MCP 2025-11-25 asks: a browser request from
  an origin that is neither this host nor in `ALLOWED_ORIGINS` gets `403`. Requests with
  no `Origin` (the TensorPass connector, curl, another MCP client) are allowed, because
  they are not browser requests.
- **Rate limit**: 60 requests a minute per address, then `429`.
- **Stateless**: one server and one transport per request, so it runs as a serverless
  function with no session store. The order store is in memory, so an order placed on one
  instance is not visible on another; a real deployment keeps orders in Postgres.
- **No provider key** anywhere in the server. The SDK talks to the wallet in the
  visitor's browser.

## Files

```
app/page.tsx                 the menu page
app/ChatPanel.tsx            the AI chat module (approval="ask", mcp="/api/mcp")
app/api/mcp/route.ts         the MCP server over Streamable HTTP
lib/data.ts                  menu, tables, categories, opening hours
lib/store.ts                 in-memory orders, bookings and availability
lib/tools.ts                 the five MCP tools, their JSON Schemas and annotations
```

## Not verified in this build

The end-to-end chat needs AI Wallet installed in the visitor's browser plus a connected
AI account, so the chat itself was not exercised headlessly here. What was verified: the
production build, `initialize`, `tools/list` (5 tools, correct `readOnlyHint` values), a
read call (`search_menu`), an availability call, a write call (`place_order` returning
`ORD-1001`), and the `403` on a foreign `Origin`.
