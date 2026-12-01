import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ls, cookie, hashPassword, uid } from "./storage";
import { calcTotals, seedDb } from "./db";
import { round2 } from "./format";

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const KEYS = { db: "rs_db_v1", cart: "rs_cart", wish: "rs_wish", coupon: "rs_coupon" };
const SESSION = "rs_session";
const RECENT = "rs_recent";
const CONSENT = "rs_consent";

const loadDb = () => {
  const saved = ls.get(KEYS.db);
  return saved && Array.isArray(saved.products) ? saved : seedDb();
};
const readSession = () => {
  try {
    const s = JSON.parse(cookie.get(SESSION) || "null");
    return s && s.uid ? s.uid : null;
  } catch {
    return null;
  }
};

export function StoreProvider({ children }) {
  const [db, setDb] = useState(loadDb);
  const [cart, setCart] = useState(() => ls.get(KEYS.cart, []));
  const [wish, setWish] = useState(() => ls.get(KEYS.wish, []));
  const [couponCode, setCouponCode] = useState(() => ls.get(KEYS.coupon, null));
  const [sessionId, setSessionId] = useState(readSession);
  const [recent, setRecent] = useState(() => {
    try { return JSON.parse(cookie.get(RECENT) || "[]"); } catch { return []; }
  });
  const [consent, setConsent] = useState(() => cookie.get(CONSENT) === "1");
  const [toasts, setToasts] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  /* Refs always hold the latest value so actions can return results synchronously */
  const dbRef = useRef(db);
  const cartRef = useRef(cart);
  dbRef.current = db;
  cartRef.current = cart;

  /* ---------- Persistence ---------- */
  useEffect(() => ls.set(KEYS.db, db), [db]);
  useEffect(() => ls.set(KEYS.cart, cart), [cart]);
  useEffect(() => ls.set(KEYS.wish, wish), [wish]);
  useEffect(() => (couponCode ? ls.set(KEYS.coupon, couponCode) : ls.remove(KEYS.coupon)), [couponCode]);

  /* Keep tabs in sync */
  useEffect(() => {
    const on = (e) => {
      if (e.key === KEYS.db) setDb(loadDb());
      if (e.key === KEYS.cart) setCart(ls.get(KEYS.cart, []));
      if (e.key === KEYS.wish) setWish(ls.get(KEYS.wish, []));
    };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  const commit = useCallback((patch) => {
    const next = { ...dbRef.current, ...patch };
    dbRef.current = next;
    setDb(next);
  }, []);
  const commitCart = useCallback((next) => {
    cartRef.current = next;
    setCart(next);
  }, []);

  /* ---------- Toasts ---------- */
  const toast = useCallback((message, type = "ok") => {
    const id = uid("t");
    setToasts((t) => [...t.slice(-3), { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  /* ---------- Derived ---------- */
  const user = useMemo(() => db.users.find((u) => u.id === sessionId) || null, [db.users, sessionId]);
  const isAdmin = user?.role === "admin";
  const productMap = useMemo(() => Object.fromEntries(db.products.map((p) => [p.id, p])), [db.products]);

  const lines = useMemo(
    () =>
      cart
        .map((l) => {
          const product = productMap[l.pid];
          return product ? { ...l, product, total: round2(product.price * l.qty) } : null;
        })
        .filter(Boolean),
    [cart, productMap],
  );
  const cartCount = lines.reduce((a, l) => a + l.qty, 0);
  const cartSubtotal = round2(lines.reduce((a, l) => a + l.total, 0));
  const coupon = useMemo(
    () => db.coupons.find((c) => c.code === couponCode && c.active) || null,
    [db.coupons, couponCode],
  );

  const ratingOf = useCallback(
    (p) => {
      const rs = db.reviews.filter((r) => r.pid === p.id);
      const count = p.reviews + rs.length;
      const avg = count ? (p.rating * p.reviews + rs.reduce((a, r) => a + r.rating, 0)) / count : 0;
      return { avg: Math.round(avg * 10) / 10, count };
    },
    [db.reviews],
  );

  /* ---------- Auth ---------- */
  const startSession = (id, remember) => {
    cookie.set(SESSION, JSON.stringify({ uid: id, t: Date.now() }), remember ? 30 : 1);
    setSessionId(id);
  };

  const register = ({ name, email, password }) => {
    const mail = email.trim().toLowerCase();
    if (dbRef.current.users.some((u) => u.email === mail)) return { ok: false, error: "An account with this email already exists" };
    const u = {
      id: uid("u"), name: name.trim(), email: mail, passHash: hashPassword(mail, password),
      role: "customer", phone: "", addresses: [], createdAt: Date.now(),
    };
    commit({ users: [...dbRef.current.users, u] });
    startSession(u.id, true);
    return { ok: true, user: u };
  };

  const login = ({ email, password, remember = true }) => {
    const mail = email.trim().toLowerCase();
    const u = dbRef.current.users.find((x) => x.email === mail);
    if (!u || u.passHash !== hashPassword(mail, password)) return { ok: false, error: "Wrong email or password" };
    if (u.blocked) return { ok: false, error: "This account has been blocked" };
    startSession(u.id, remember);
    return { ok: true, user: u };
  };

  const logout = () => {
    cookie.remove(SESSION);
    setSessionId(null);
  };

  const updateUser = (id, patch) =>
    commit({ users: dbRef.current.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) });

  const updateProfile = ({ name, phone }) => {
    updateUser(user.id, { name: name.trim(), phone: phone.trim() });
    return { ok: true };
  };

  const changePassword = (current, next) => {
    if (user.passHash !== hashPassword(user.email, current)) return { ok: false, error: "Current password is wrong" };
    updateUser(user.id, { passHash: hashPassword(user.email, next) });
    return { ok: true };
  };

  const saveAddress = (addr) => {
    const list = user.addresses || [];
    let next;
    if (addr.id) next = list.map((a) => (a.id === addr.id ? { ...a, ...addr } : a));
    else next = [...list, { ...addr, id: uid("a") }];
    if (addr.isDefault) next = next.map((a) => ({ ...a, isDefault: a.id === (addr.id || next[next.length - 1].id) }));
    if (!next.some((a) => a.isDefault) && next[0]) next[0] = { ...next[0], isDefault: true };
    updateUser(user.id, { addresses: next });
  };
  const deleteAddress = (id) => {
    let next = (user.addresses || []).filter((a) => a.id !== id);
    if (next.length && !next.some((a) => a.isDefault)) next[0] = { ...next[0], isDefault: true };
    updateUser(user.id, { addresses: next });
  };

  /* ---------- Cart ---------- */
  const addToCart = (pid, qty = 1, opts = {}) => {
    const p = dbRef.current.products.find((x) => x.id === pid);
    if (!p) return false;
    if (p.stock <= 0) { toast("Sorry, this item is out of stock", "err"); return false; }
    const color = opts.color ?? p.colors[0]?.name ?? "";
    const size = opts.size ?? "";
    if (p.sizes.length && !size) { toast("Please choose a size", "err"); return false; }
    const key = `${pid}|${color}|${size}`;
    const cur = cartRef.current;
    const found = cur.find((l) => l.key === key);
    const nextQty = Math.min((found?.qty || 0) + qty, p.stock);
    const next = found
      ? cur.map((l) => (l.key === key ? { ...l, qty: nextQty } : l))
      : [...cur, { key, pid, qty: nextQty, color, size }];
    commitCart(next);
    toast(`${p.name} added to cart`);
    return true;
  };
  const setQty = (key, qty) => {
    const l = cartRef.current.find((x) => x.key === key);
    const p = l && productMap[l.pid];
    if (!p) return;
    if (qty <= 0) return removeLine(key);
    commitCart(cartRef.current.map((x) => (x.key === key ? { ...x, qty: Math.min(qty, p.stock) } : x)));
  };
  const removeLine = (key) => commitCart(cartRef.current.filter((l) => l.key !== key));
  const clearCart = () => commitCart([]);

  const applyCoupon = (code) => {
    const c = dbRef.current.coupons.find((x) => x.code === code.trim().toUpperCase());
    if (!c || !c.active) return { ok: false, error: "This coupon code is not valid" };
    if (cartSubtotal < (c.minSubtotal || 0)) return { ok: false, error: `Spend at least $${c.minSubtotal} to use ${c.code}` };
    setCouponCode(c.code);
    return { ok: true, coupon: c };
  };
  const removeCoupon = () => setCouponCode(null);

  /* ---------- Wishlist ---------- */
  const toggleWish = (pid) => {
    const has = wish.includes(pid);
    setWish(has ? wish.filter((x) => x !== pid) : [...wish, pid]);
    toast(has ? "Removed from wishlist" : "Saved to wishlist");
  };

  /* ---------- Recently viewed (cookie) ---------- */
  const trackView = useCallback((pid) => {
    setRecent((cur) => {
      const next = [pid, ...cur.filter((x) => x !== pid)].slice(0, 8);
      cookie.set(RECENT, JSON.stringify(next), 14);
      return next;
    });
  }, []);

  /* ---------- Orders ---------- */
  const placeOrder = ({ email, address, method, payment }) => {
    const cur = cartRef.current;
    const products = dbRef.current.products;
    const items = [];
    for (const l of cur) {
      const p = products.find((x) => x.id === l.pid);
      if (!p) continue;
      if (p.stock < l.qty) return { ok: false, error: `Only ${p.stock} left of ${p.name}` };
      items.push({ pid: p.id, name: p.name, price: p.price, qty: l.qty, icon: p.icon, hue: p.hue, color: l.color, size: l.size });
    }
    if (!items.length) return { ok: false, error: "Your cart is empty" };
    const subtotal = round2(items.reduce((a, l) => a + l.price * l.qty, 0));
    const t = calcTotals(subtotal, coupon, method);
    const orders = dbRef.current.orders;
    const num = orders.reduce((m, o) => Math.max(m, Number(o.id.split("-")[1]) || 0), 10000) + 1;
    const now = Date.now();
    const order = {
      id: `RS-${num}`, userId: user?.id || null, email: email.trim().toLowerCase(), items, address,
      shipping: { method, cost: t.shipping }, payment, coupon: coupon ? coupon.code : null, ...t,
      status: "Processing", createdAt: now, history: [{ status: "Processing", at: now }],
    };
    const stockMap = Object.fromEntries(items.map((i) => [i.pid, i.qty]));
    commit({
      orders: [order, ...orders],
      products: products.map((p) => (stockMap[p.id] ? { ...p, stock: p.stock - stockMap[p.id] } : p)),
    });
    commitCart([]);
    setCouponCode(null);
    return { ok: true, order };
  };

  const setOrderStatus = (id, status) => {
    const o = dbRef.current.orders.find((x) => x.id === id);
    if (!o || o.status === status) return;
    let products = dbRef.current.products;
    /* Return stock when cancelling, take it back if re-activated */
    if (status === "Cancelled" && o.status !== "Cancelled")
      products = products.map((p) => { const i = o.items.find((x) => x.pid === p.id); return i ? { ...p, stock: p.stock + i.qty } : p; });
    if (o.status === "Cancelled" && status !== "Cancelled")
      products = products.map((p) => { const i = o.items.find((x) => x.pid === p.id); return i ? { ...p, stock: Math.max(0, p.stock - i.qty) } : p; });
    commit({
      products,
      orders: dbRef.current.orders.map((x) =>
        x.id === id ? { ...x, status, history: [...x.history, { status, at: Date.now() }] } : x),
    });
  };
  const cancelOrder = (id) => setOrderStatus(id, "Cancelled");

  /* ---------- Reviews ---------- */
  const addReview = (pid, { rating, text }) => {
    if (!user) return { ok: false, error: "Please log in to write a review" };
    const r = { id: uid("r"), pid, userId: user.id, name: user.name, rating, text: text.trim(), createdAt: Date.now() };
    commit({ reviews: [r, ...dbRef.current.reviews] });
    return { ok: true };
  };
  const deleteReview = (id) => commit({ reviews: dbRef.current.reviews.filter((r) => r.id !== id) });

  /* ---------- Admin ---------- */
  const saveProduct = (p) => {
    const list = dbRef.current.products;
    if (p.id && list.some((x) => x.id === p.id)) commit({ products: list.map((x) => (x.id === p.id ? { ...x, ...p } : x)) });
    else commit({ products: [{ ...p, id: uid("p"), createdAt: Date.now(), rating: 0, reviews: 0 }, ...list] });
  };
  const deleteProduct = (id) => {
    commit({ products: dbRef.current.products.filter((p) => p.id !== id) });
    commitCart(cartRef.current.filter((l) => l.pid !== id));
    setWish((w) => w.filter((x) => x !== id));
  };
  const saveCoupon = (c) => {
    const code = c.code.trim().toUpperCase();
    const list = dbRef.current.coupons;
    const exists = list.some((x) => x.code === (c.oldCode || code));
    const clean = { ...c, code };
    delete clean.oldCode;
    commit({ coupons: exists ? list.map((x) => (x.code === (c.oldCode || code) ? clean : x)) : [...list, clean] });
  };
  const deleteCoupon = (code) => commit({ coupons: dbRef.current.coupons.filter((c) => c.code !== code) });
  const deleteUser = (id) => commit({ users: dbRef.current.users.filter((u) => u.id !== id) });

  const resetData = () => {
    [KEYS.db, KEYS.cart, KEYS.wish, KEYS.coupon].forEach(ls.remove);
    cookie.remove(SESSION);
    cookie.remove(RECENT);
    const fresh = seedDb();
    dbRef.current = fresh;
    setDb(fresh);
    commitCart([]);
    setWish([]);
    setCouponCode(null);
    setRecent([]);
    setSessionId(null);
    toast("Demo data has been reset");
  };

  const acceptCookies = () => {
    cookie.set(CONSENT, "1", 365);
    setConsent(true);
  };

  const value = {
    ...db, user, isAdmin, productMap, ratingOf,
    cart: lines, cartCount, cartSubtotal, coupon, cartOpen, setCartOpen,
    wish, recent, consent, toasts,
    register, login, logout, updateProfile, changePassword, saveAddress, deleteAddress,
    addToCart, setQty, removeLine, clearCart, applyCoupon, removeCoupon,
    toggleWish, trackView, placeOrder, setOrderStatus, cancelOrder,
    addReview, deleteReview, saveProduct, deleteProduct, saveCoupon, deleteCoupon,
    updateUser, deleteUser, resetData, acceptCookies, toast,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
