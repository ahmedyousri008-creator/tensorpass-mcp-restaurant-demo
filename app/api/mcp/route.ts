// The site's MCP server over Streamable HTTP, on one endpoint: /api/mcp.
//
// - Stateless: one server and one transport per request, so it runs as a
//   serverless function with no session store.
// - The Origin header is validated on every request (MCP 2025-11-25) and an
//   invalid one gets 403. Requests with no Origin (the TensorPass connector,
//   curl, another MCP client) are allowed, because they are not browser
//   requests and CORS does not apply to them.
// - A per-address rate limit keeps a public tool surface from being hammered.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { registerTools } from '@/lib/tools';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EXTRA_ORIGINS = (process.env.ALLOWED_ORIGINS ?? '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

const CORS_HEADERS = {
  'access-control-allow-methods': 'POST, GET, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, mcp-session-id, mcp-protocol-version, authorization, last-event-id',
  'access-control-expose-headers': 'mcp-session-id, mcp-protocol-version',
  'access-control-max-age': '86400',
};

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 60;
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(address: string): boolean {
  const now = Date.now();
  const row = hits.get(address);
  if (!row || row.resetAt < now) {
    hits.set(address, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  row.count += 1;
  return row.count > MAX_PER_WINDOW;
}

function originAllowed(request: Request): string | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;
  const host = request.headers.get('host');
  if (EXTRA_ORIGINS.includes(origin)) return origin;
  try {
    if (host && new URL(origin).host === host) return origin;
  } catch {
    return null;
  }
  return null;
}

function jsonError(status: number, code: number, message: string, origin: string | null) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', error: { code, message }, id: null }), {
    status,
    headers: {
      'content-type': 'application/json',
      ...CORS_HEADERS,
      ...(origin ? { 'access-control-allow-origin': origin, vary: 'Origin' } : {}),
    },
  });
}

export async function OPTIONS(request: Request) {
  const origin = originAllowed(request);
  if (request.headers.get('origin') && !origin) return jsonError(403, -32600, 'Origin not allowed', null);
  return new Response(null, {
    status: 204,
    headers: { ...CORS_HEADERS, ...(origin ? { 'access-control-allow-origin': origin, vary: 'Origin' } : {}) },
  });
}

export async function POST(request: Request) {
  const origin = originAllowed(request);
  if (request.headers.get('origin') && !origin) return jsonError(403, -32600, 'Origin not allowed', null);

  const address =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  if (rateLimited(address)) return jsonError(429, -32000, 'Too many requests', origin);

  const server = new McpServer({ name: 'nile-menu-mcp', version: '1.0.0' });
  registerTools(server);

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless
    enableJsonResponse: true,
  });

  await server.connect(transport);
  const response = await transport.handleRequest(request);

  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) headers.set(key, value);
  if (origin) {
    headers.set('access-control-allow-origin', origin);
    headers.set('vary', 'Origin');
  }
  return new Response(response.body, { status: response.status, headers });
}

export async function GET() {
  // No server-initiated stream in stateless mode.
  return new Response('Method Not Allowed: this MCP endpoint answers POST only.', {
    status: 405,
    headers: { allow: 'POST, OPTIONS', ...CORS_HEADERS },
  });
}

export async function DELETE() {
  return new Response('Method Not Allowed: this MCP endpoint is stateless.', {
    status: 405,
    headers: { allow: 'POST, OPTIONS', ...CORS_HEADERS },
  });
}
