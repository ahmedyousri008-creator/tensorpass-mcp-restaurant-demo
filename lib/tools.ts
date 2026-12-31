// The site's MCP tools. Four read the site's public data; one writes an order.
// The write tool carries no readOnlyHint, so a client that turns on TensorPass
// tool approval (approval="ask") shows the visitor a card before it runs.

import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CATEGORIES, MENU, OPENING_HOURS, TABLES } from './data';
import { freeTables, nextOrderId, resolveLines, saveOrder } from './store';

const json = (value: unknown) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }],
});

const READ_ONLY = { readOnlyHint: true, openWorldHint: false, destructiveHint: false };
const WRITE = { readOnlyHint: false, openWorldHint: false, destructiveHint: false };

export function registerTools(server: McpServer) {
  server.registerTool(
    'list_facets',
    {
      title: 'List menu facets',
      description:
        "Return the values this restaurant's menu can be filtered by: categories, dietary tags and the price range, plus the opening hours. Call it first when the visitor's question is open ended. Takes no arguments.",
      inputSchema: {},
      annotations: READ_ONLY,
    },
    async () => {
      const prices = MENU.filter((m) => m.available).map((m) => m.price);
      return json({
        categories: Object.entries(CATEGORIES).map(([key, label]) => ({ key, ...label })),
        tags: [...new Set(MENU.flatMap((m) => m.tags))].sort(),
        price_range_egp: { min: Math.min(...prices), max: Math.max(...prices) },
        currency: 'EGP',
        opening_hours: OPENING_HOURS,
      });
    },
  );

  server.registerTool(
    'search_menu',
    {
      title: 'Search the menu',
      description:
        "Search the restaurant's menu by free text (Arabic or English), category or maximum price. Send only the filters the visitor actually named. Returns up to 8 items by default (25 at most). An empty list means no match: relax one filter and search again instead of inventing a dish.",
      inputSchema: {
        query: z.string().max(120).optional().describe('Free text: a dish name or an ingredient, in Arabic or English'),
        category: z.enum(['grills', 'mezze', 'main', 'desserts', 'drinks']).optional(),
        tag: z.string().max(30).optional().describe('Dietary tag, such as vegan, vegetarian, fish, chicken, meat, nuts, spicy, gluten-free, cold'),
        max_price: z.number().positive().max(10000).optional().describe('Highest price in EGP'),
        limit: z.number().int().min(1).max(25).optional(),
      },
      annotations: READ_ONLY,
    },
    async ({ query, category, tag, max_price, limit }) => {
      const q = query?.trim().toLowerCase();
      const rows = MENU.filter((item) => {
        if (category && item.category !== category) return false;
        if (tag && !item.tags.includes(tag.toLowerCase())) return false;
        if (max_price !== undefined && item.price > max_price) return false;
        if (!q) return true;
        const haystack = [item.slug, item.name.ar, item.name.en, item.description.ar, item.description.en, ...item.tags]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
        .slice(0, limit ?? 8)
        .map((item) => ({
          slug: item.slug,
          name: item.name,
          category: item.category,
          price_egp: item.price,
          tags: item.tags,
          available: item.available,
        }));
      return json({ count: rows.length, items: rows });
    },
  );

  server.registerTool(
    'get_item',
    {
      title: 'Get one menu item',
      description:
        "Return one dish's full public record: names, description, price in EGP, tags and whether it is available today. Use the slug returned by search_menu.",
      inputSchema: { slug: z.string().min(1).max(60) },
      annotations: READ_ONLY,
    },
    async ({ slug }) => {
      const item = MENU.find((m) => m.slug === slug.toLowerCase());
      if (!item) return json({ error: 'not_found', slug, hint: 'Call search_menu to get a valid slug.' });
      return json({ ...item, price_egp: item.price, currency: 'EGP' });
    },
  );

  server.registerTool(
    'check_table_availability',
    {
      title: 'Check table availability',
      description:
        "Return which tables can seat a party on a date and time. Dates are YYYY-MM-DD and times are 24-hour HH:MM inside the opening hours (13:00 to 01:00). Read only: it holds no table. A booking is not held by this tool.",
      inputSchema: {
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe('Date in YYYY-MM-DD'),
        time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).describe('Time in 24-hour HH:MM'),
        party_size: z.number().int().min(1).max(8),
      },
      annotations: READ_ONLY,
    },
    async ({ date, time, party_size }) => {
      const tables = freeTables(date, time, party_size);
      return json({
        date,
        time,
        party_size,
        free_tables: tables,
        can_seat: tables.length > 0,
        note: tables.length ? 'These tables are free at that time.' : 'No table fits that party at that time. Try another time or a smaller party.',
      });
    },
  );

  server.registerTool(
    'place_order',
    {
      title: 'Place a food order',
      description:
        'Place a takeaway or dine-in order for a table. This creates an order and changes data, so the visitor sees an approval card before it runs. Read the menu with search_menu or get_item first, and send only dishes the visitor asked for.',
      inputSchema: {
        table: z.number().int().min(1).max(99).describe('Table number for dine-in'),
        guest_name: z.string().min(2).max(60),
        items: z
          .array(z.object({ slug: z.string().min(1).max(60), qty: z.number().int().min(1).max(20) }))
          .min(1)
          .max(20),
        notes: z.string().max(200).optional(),
      },
      annotations: WRITE,
    },
    async ({ table, guest_name, items, notes }) => {
      if (!TABLES.some((t) => t.number === table)) return json({ error: 'unknown_table', table });
      const { lines, problems, total } = resolveLines(items);
      if (!lines.length) return json({ error: 'no_valid_items', problems });
      const order = saveOrder({
        id: nextOrderId(),
        table,
        guestName: guest_name,
        items: lines,
        total,
        notes,
        status: 'placed',
        createdAt: new Date().toISOString(),
      });
      return json({ placed: true, order, problems, currency: 'EGP' });
    },
  );
}
