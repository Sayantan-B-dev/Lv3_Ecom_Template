import { site } from "@/config/content";
import type { CartItem, CartLine, MockOrder, Product } from "@/lib/types";

export function buildCartLines(items: CartItem[], products: Product[]): CartLine[] {
  const index = new Map(products.map((product) => [product.slug, product]));
  return items
    .map((item) => {
      const product = index.get(item.slug);
      if (!product) return null;
      return { ...item, product, lineTotal: product.price * item.quantity };
    })
    .filter((line): line is CartLine => line !== null);
}

export function cartTotals(lines: CartLine[]) {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = lines.length === 0 || subtotal >= site.freeShippingThreshold ? 0 : site.flatShippingFee;
  const tax = subtotal * site.taxRate;
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

export function createMockOrder(input: {
  email: string;
  name: string;
  line1: string;
  city: string;
  postal: string;
  country: string;
  lines: CartLine[];
}): MockOrder {
  const totals = cartTotals(input.lines);
  const id = `MCK-${Date.now().toString(36).toUpperCase()}`;
  return {
    id,
    email: input.email,
    createdAt: new Date().toISOString(),
    items: input.lines,
    subtotal: totals.subtotal,
    shipping: totals.shipping,
    tax: totals.tax,
    total: totals.total,
    status: "confirmed",
    address: {
      name: input.name,
      line1: input.line1,
      city: input.city,
      postal: input.postal,
      country: input.country,
    },
  };
}

const ORDER_KEY = "meridian.orders";
const LAST_ORDER_KEY = "meridian.lastOrder";
export const ORDERS_CHANGED_EVENT = "meridian:orders-changed";
let ordersRevision = 0;

export function getOrdersRevision(): number {
  return ordersRevision;
}

function readLastOrder(): MockOrder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_ORDER_KEY);
    return raw ? (JSON.parse(raw) as MockOrder) : null;
  } catch {
    return null;
  }
}

export function readOrders(): MockOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const orders = JSON.parse(window.localStorage.getItem(ORDER_KEY) ?? "[]") as MockOrder[];
    const last = readLastOrder();
    if (!last || orders.some((order) => order.id === last.id)) return orders;
    return [last, ...orders];
  } catch {
    return [];
  }
}

export function saveOrder(order: MockOrder): void {
  if (typeof window === "undefined") return;
  const existing = readOrders();
  window.localStorage.setItem(ORDER_KEY, JSON.stringify([order, ...existing]));
  ordersRevision += 1;
  window.dispatchEvent(new Event(ORDERS_CHANGED_EVENT));
}

export function findOrder(id: string): MockOrder | null {
  return readOrders().find((order) => order.id === id) ?? null;
}
