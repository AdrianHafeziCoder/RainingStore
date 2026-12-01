import { PRODUCTS, DEFAULT_COUPONS } from "../data/products";
import { round2 } from "./format";

export const TAX_RATE = 0.08;
export const FREE_SHIPPING_FROM = 75;
export const SHIPPING = {
  standard: { label: "Standard (3-5 days)", cost: 6.99 },
  express: { label: "Express (1-2 days)", cost: 14.99 },
};
export const ORDER_STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

/* Precomputed hashes (see hashPassword in storage.js) */
const ADMIN_HASH = "2f21efadb4a7949769c40036be0adc4b3832e3f63f9038e8694b00ecaec79be5";
const USER_HASH = "b7a1080048b0fa04afc1825dc2bf86b8d7d4682aa63c6e9eaaa3ecf5cf21d424";

export const DEMO_ADMIN = { email: "admin@rainingstore.com", password: "Admin1234" };
export const DEMO_USER = { email: "user@rainingstore.com", password: "User1234" };

/* ---------- Totals (used by cart, checkout and orders) ---------- */
export function couponDiscount(coupon, subtotal) {
  if (!coupon || !coupon.active || subtotal < (coupon.minSubtotal || 0)) return 0;
  if (coupon.type === "percent") return round2((subtotal * coupon.value) / 100);
  return round2(Math.min(coupon.value, subtotal));
}

export function calcTotals(subtotal, coupon, method = "standard") {
  const discount = couponDiscount(coupon, subtotal);
  const after = round2(subtotal - discount);
  const valid = coupon && coupon.active && subtotal >= (coupon.minSubtotal || 0);
  let shipping = 0;
  if (subtotal > 0) {
    if (method === "express") shipping = SHIPPING.express.cost;
    else if (after < FREE_SHIPPING_FROM && !(valid && coupon.freeShip)) shipping = SHIPPING.standard.cost;
  }
  const tax = round2(after * TAX_RATE);
  return { subtotal: round2(subtotal), discount, shipping, tax, total: round2(after + shipping + tax) };
}

/* ---------- Seed data ---------- */
const DAY = 864e5;

function seedOrders(userId, products) {
  const pick = (i) => products[i % products.length];
  const specs = [
    { items: [[0, 1], [8, 1]], status: "Delivered", ago: 52 },
    { items: [[14, 1]], status: "Delivered", ago: 38 },
    { items: [[22, 2], [23, 1]], status: "Delivered", ago: 21 },
    { items: [[2, 1], [10, 1]], status: "Shipped", ago: 6 },
    { items: [[26, 1]], status: "Processing", ago: 2 },
    { items: [[34, 1], [3, 1]], status: "Cancelled", ago: 12 },
  ];
  return specs.map((s, i) => {
    const items = s.items.map(([pi, qty]) => {
      const p = pick(pi);
      return {
        pid: p.id, name: p.name, price: p.price, qty, icon: p.icon, hue: p.hue,
        color: p.colors[0]?.name || "", size: p.sizes[0] || "",
      };
    });
    const subtotal = round2(items.reduce((a, l) => a + l.price * l.qty, 0));
    const t = calcTotals(subtotal, null, "standard");
    const at = Date.now() - s.ago * DAY;
    return {
      id: `RS-${10001 + i}`, userId, email: DEMO_USER.email, items,
      address: { name: "Demo Customer", phone: "+1 555 0100", line1: "12 Drizzle Lane", city: "Seattle", zip: "98101", country: "United States" },
      shipping: { method: "standard", cost: t.shipping }, payment: { brand: "Visa", last4: "4242" },
      coupon: null, ...t, status: s.status, createdAt: at,
      history: [{ status: "Processing", at }, ...(s.status !== "Processing" ? [{ status: s.status, at: at + DAY }] : [])],
    };
  });
}

export function seedDb() {
  const products = PRODUCTS.map((p) => ({ ...p }));
  const userId = "u_demo";
  return {
    version: 1,
    products,
    coupons: DEFAULT_COUPONS.map((c) => ({ ...c })),
    users: [
      { id: "u_admin", name: "Store Admin", email: DEMO_ADMIN.email, passHash: ADMIN_HASH, role: "admin", phone: "", addresses: [], createdAt: Date.now() - 90 * DAY },
      {
        id: userId, name: "Demo Customer", email: DEMO_USER.email, passHash: USER_HASH, role: "customer", phone: "+1 555 0100",
        addresses: [{ id: "a1", label: "Home", name: "Demo Customer", phone: "+1 555 0100", line1: "12 Drizzle Lane", city: "Seattle", zip: "98101", country: "United States", isDefault: true }],
        createdAt: Date.now() - 60 * DAY,
      },
    ],
    orders: seedOrders(userId, products),
    reviews: [
      { id: "r1", pid: "p1", userId: "u_demo", name: "Demo Customer", rating: 5, text: "Survived a proper storm without flipping. Worth every cent.", createdAt: Date.now() - 20 * DAY },
      { id: "r2", pid: "p1", userId: null, name: "Mara K.", rating: 4, text: "Sturdy and looks great. Slightly heavy but that is the price of solid ribs.", createdAt: Date.now() - 31 * DAY },
      { id: "r3", pid: "p9", userId: null, name: "Jonas P.", rating: 5, text: "Comfortable all day. My feet stayed dry on a flooded street.", createdAt: Date.now() - 14 * DAY },
      { id: "r4", pid: "p15", userId: null, name: "Elena R.", rating: 5, text: "Laptop stayed bone dry in a downpour. Great bag.", createdAt: Date.now() - 9 * DAY },
    ],
  };
}
