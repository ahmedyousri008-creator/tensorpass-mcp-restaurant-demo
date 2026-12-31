// In-memory state for the demo. A real site keeps this in Postgres.
// Serverless note: each cold instance starts empty, which is fine for a demo
// and is called out in the README.

import { MENU, TABLES } from './data';

export type OrderLine = { slug: string; qty: number; name: string; unitPrice: number; lineTotal: number };
export type Order = {
  id: string;
  table: number;
  guestName: string;
  items: OrderLine[];
  total: number;
  notes?: string;
  status: 'placed';
  createdAt: string;
};

export type Booking = { id: string; table: number; partySize: number; date: string; time: string; guestName: string };

const orders = new Map<string, Order>();
const bookings: Booking[] = [];
let seq = 1000;

export function nextOrderId(): string {
  seq += 1;
  return `ORD-${seq}`;
}

export function saveOrder(order: Order): Order {
  orders.set(order.id, order);
  return order;
}

export function getOrder(id: string): Order | undefined {
  return orders.get(id);
}

export function listBookings(date: string): Booking[] {
  return bookings.filter((b) => b.date === date);
}

export function addBooking(b: Booking): Booking {
  bookings.push(b);
  return b;
}

/** Tables that fit a party and are not already booked at that date and time. */
export function freeTables(date: string, time: string, partySize: number): number[] {
  const taken = new Set(listBookings(date).filter((b) => b.time === time).map((b) => b.table));
  return TABLES.filter((t) => t.seats >= partySize && !taken.has(t.number)).map((t) => t.number);
}

export function resolveLines(items: { slug: string; qty: number }[]) {
  const lines: OrderLine[] = [];
  const problems: string[] = [];
  for (const raw of items) {
    const item = MENU.find((m) => m.slug === raw.slug);
    if (!item) {
      problems.push(`unknown item: ${raw.slug}`);
      continue;
    }
    if (!item.available) {
      problems.push(`unavailable today: ${item.name.en} (${item.slug})`);
      continue;
    }
    const qty = Math.max(1, Math.min(20, Math.trunc(raw.qty)));
    lines.push({ slug: item.slug, qty, name: item.name.en, unitPrice: item.price, lineTotal: item.price * qty });
  }
  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  return { lines, problems, total };
}
