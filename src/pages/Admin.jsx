import { useMemo, useState } from "react";
import { Link } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { CATEGORIES, COLORS } from "../data/products";
import { ORDER_STATUSES } from "../lib/db";
import { money, fmtDate, round2 } from "../lib/format";
import { Field, Modal } from "../components/Field";
import { Icon } from "../components/Icons";
import DashLayout, { Stat } from "../components/DashLayout";
import OrderDetail, { StatusChip } from "../components/OrderDetail";
import ProductArt, { ICON_KEYS } from "../components/ProductArt";

const TABS = [
  ["overview", "Overview", "chart"],
  ["products", "Products", "tag"],
  ["orders", "Orders", "box"],
  ["customers", "Customers", "users"],
  ["coupons", "Coupons", "dollar"],
  ["settings", "Settings", "grid"],
];
const DAY = 864e5;

export default function Admin({ tab = "overview" }) {
  const t = TABS.some(([k]) => k === tab) ? tab : "overview";
  return (
    <DashLayout title="Admin panel" subtitle="Manage your store" base="/admin" tabs={TABS} tab={t}>
      {t === "overview" && <Overview />}
      {t === "products" && <Products />}
      {t === "orders" && <Orders />}
      {t === "customers" && <Customers />}
      {t === "coupons" && <Coupons />}
      {t === "settings" && <Settings />}
    </DashLayout>
  );
}

/* ---------------- Overview ---------------- */
function Overview() {
  const { orders, users, products } = useStore();
  const live = orders.filter((o) => o.status !== "Cancelled");
  const revenue = round2(live.reduce((a, o) => a + o.total, 0));
  const low = products.filter((p) => p.stock <= 10);

  const weeks = useMemo(() => {
    const now = Date.now();
    return Array.from({ length: 8 }, (_, k) => {
      const i = 7 - k;
      const from = now - (i + 1) * 7 * DAY;
      const to = now - i * 7 * DAY;
      const sum = live.filter((o) => o.createdAt > from && o.createdAt <= to).reduce((a, o) => a + o.total, 0);
      return { label: new Date(from).toLocaleDateString("en-US", { month: "short", day: "numeric" }), sum: round2(sum) };
    });
  }, [live]);
  const maxW = Math.max(1, ...weeks.map((w) => w.sum));

  const top = useMemo(() => {
    const m = {};
    live.forEach((o) => o.items.forEach((i) => { m[i.pid] = m[i.pid] || { ...i, qty: 0 }; m[i.pid].qty += i.qty; }));
    return Object.values(m).sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [live]);

  const byStatus = ORDER_STATUSES.map((s) => [s, orders.filter((o) => o.status === s).length]);

  return (
    <>
      <h1>Overview</h1>
      <div className="stats">
        <Stat icon="dollar" label="Revenue" value={money(revenue)} hint={`${live.length} paid orders`} />
        <Stat icon="box" label="Orders" value={orders.length} hint={`${orders.filter((o) => o.status === "Processing").length} to process`} />
        <Stat icon="users" label="Customers" value={users.filter((u) => u.role === "customer").length} />
        <Stat icon="tag" label="Products" value={products.length} hint={`${low.length} low stock`} />
      </div>

      <div className="panel">
        <h3>Revenue, last 8 weeks</h3>
        <svg className="chart" viewBox="0 0 480 190" role="img" aria-label="Weekly revenue bar chart">
          {[0, 0.5, 1].map((g) => (
            <g key={g}>
              <line x1="40" x2="475" y1={150 - g * 120} y2={150 - g * 120} className="chart__grid" />
              <text x="34" y={154 - g * 120} textAnchor="end" className="chart__txt">{g ? `$${Math.round(maxW * g)}` : "0"}</text>
            </g>
          ))}
          {weeks.map((w, i) => {
            const h = (w.sum / maxW) * 120;
            return (
              <g key={i}>
                <rect x={52 + i * 53} y={150 - h} width="32" height={Math.max(h, 1)} rx="6" className="chart__bar"><title>{`${w.label}: ${money(w.sum)}`}</title></rect>
                <text x={68 + i * 53} y="172" textAnchor="middle" className="chart__txt">{w.label}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="cards2">
        <div className="panel">
          <h3>Top sellers</h3>
          {top.length === 0 ? <p className="muted">No sales yet.</p> : (
            <ul className="rows">
              {top.map((i) => (
                <li key={i.pid}>
                  <span className="thumb"><ProductArt icon={i.icon} hue={i.hue} color="#38bdf8" /></span>
                  <Link to={`/product/${i.pid}`}>{i.name}</Link>
                  <strong>{i.qty} sold</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="panel">
          <h3>Orders by status</h3>
          <ul className="rows">
            {byStatus.map(([s, n]) => <li key={s}><StatusChip status={s} /><span className="bar"><i style={{ width: `${orders.length ? (n / orders.length) * 100 : 0}%` }} /></span><strong>{n}</strong></li>)}
          </ul>
        </div>
      </div>

      <div className="cards2">
        <div className="panel">
          <h3>Recent orders</h3>
          <ul className="rows">
            {orders.slice(0, 5).map((o) => (
              <li key={o.id}><b>{o.id}</b><span className="muted">{fmtDate(o.createdAt)}</span><StatusChip status={o.status} /><strong>{money(o.total)}</strong></li>
            ))}
          </ul>
        </div>
        <div className="panel">
          <h3>Low stock</h3>
          {low.length === 0 ? <p className="muted">All products are well stocked.</p> : (
            <ul className="rows">
              {low.slice(0, 6).map((p) => <li key={p.id}><Link to={`/product/${p.id}`}>{p.name}</Link><strong className={p.stock === 0 ? "warn" : ""}>{p.stock} left</strong></li>)}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

/* ---------------- Products ---------------- */
const blank = () => ({
  name: "", category: CATEGORIES[0].name, price: "", oldPrice: "", stock: "20", icon: "umbrella", hue: 200, tag: "",
  colors: ["Night"], sizes: "", description: "", features: "", featured: false,
});

function Products() {
  const { products, saveProduct, deleteProduct, toast } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [f, setF] = useState(null);
  const [touched, setTouched] = useState(false);

  const list = products.filter((p) => (!cat || p.category === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));

  const open = (p) => {
    setTouched(false);
    setF(p ? {
      ...p, price: String(p.price), oldPrice: p.oldPrice ? String(p.oldPrice) : "", stock: String(p.stock),
      colors: p.colors.map((c) => c.name), sizes: p.sizes.join(", "), features: p.features.join("\n"), tag: p.tag || "",
    } : blank());
  };
  const price = Number(f?.price), old = f?.oldPrice === "" ? null : Number(f?.oldPrice), stock = Number(f?.stock);
  const errs = f && {
    name: f.name.trim().length >= 3 ? "" : "Name must be at least 3 characters",
    price: price > 0 ? "" : "Enter a price above 0",
    oldPrice: old === null || old > price ? "" : "Old price must be higher than the price",
    stock: Number.isInteger(stock) && stock >= 0 ? "" : "Enter a whole number, 0 or more",
    description: f.description.trim().length >= 10 ? "" : "Add a short description (10+ characters)",
    colors: f.colors.length ? "" : "Pick at least one color",
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggleColor = (n) => setF({ ...f, colors: f.colors.includes(n) ? f.colors.filter((c) => c !== n) : [...f.colors, n] });

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (Object.values(errs).some(Boolean)) return;
    saveProduct({
      ...(f.id ? { id: f.id } : {}),
      name: f.name.trim(), category: f.category, price: round2(price), oldPrice: old, stock, icon: f.icon, hue: Number(f.hue),
      tag: f.tag.trim(), colors: Object.values(COLORS).filter((c) => f.colors.includes(c.name)),
      sizes: f.sizes.split(",").map((s) => s.trim()).filter(Boolean), description: f.description.trim(),
      features: f.features.split("\n").map((s) => s.trim()).filter(Boolean), featured: f.featured,
    });
    toast(f.id ? "Product updated" : "Product added");
    setF(null);
  };

  return (
    <>
      <div className="section__head"><h1>Products <small className="muted">({products.length})</small></h1><button className="btn btn--sm" onClick={() => open(null)}><Icon name="plus" size={16} /> Add product</button></div>
      <div className="toolbar">
        <input className="input" placeholder="Search products..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        <select className="input input--auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
        </select>
      </div>
      <div className="panel tablewrap">
        <table className="table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th aria-label="Actions" /></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td><div className="cellprod"><span className="thumb"><ProductArt icon={p.icon} hue={p.hue} color={p.colors[0]?.hex} /></span><Link to={`/product/${p.id}`}>{p.name}</Link></div></td>
                <td>{p.category}</td>
                <td>{money(p.price)}{p.oldPrice ? <small className="muted"> <s>{money(p.oldPrice)}</s></small> : null}</td>
                <td className={p.stock === 0 ? "warn" : p.stock <= 10 ? "low" : ""}>{p.stock}</td>
                <td><input type="checkbox" checked={!!p.featured} onChange={(e) => saveProduct({ id: p.id, featured: e.target.checked })} aria-label={`Feature ${p.name}`} /></td>
                <td className="actions">
                  <button className="icon-btn icon-btn--sm" onClick={() => open(p)} aria-label={`Edit ${p.name}`}><Icon name="edit" size={16} /></button>
                  <button className="icon-btn icon-btn--sm" onClick={() => { if (window.confirm(`Delete "${p.name}"?`)) { deleteProduct(p.id); toast("Product deleted"); } }} aria-label={`Delete ${p.name}`}><Icon name="trash" size={16} /></button>
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="6" className="muted center">No products found</td></tr>}
          </tbody>
        </table>
      </div>

      {f && (
        <Modal title={f.id ? "Edit product" : "Add product"} onClose={() => setF(null)} wide>
          <form className="form-grid" onSubmit={submit} noValidate>
            <div className="span2 preview"><div className="preview__art"><ProductArt icon={f.icon} hue={Number(f.hue)} color={Object.values(COLORS).find((c) => c.name === f.colors[0])?.hex} /></div>
              <div className="preview__ctrl">
                <label>Icon<select className="input" value={f.icon} onChange={set("icon")}>{ICON_KEYS.map((k) => <option key={k}>{k}</option>)}</select></label>
                <label>Card tint<input type="range" min="0" max="360" value={f.hue} onChange={set("hue")} /></label>
              </div>
            </div>
            <Field className="span2" label="Name" value={f.name} onChange={set("name")} error={touched && errs.name} />
            <Field label="Category"><select className="input" value={f.category} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}</select></Field>
            <Field label="Tag (optional)" value={f.tag} onChange={set("tag")} placeholder="New, Best seller..." maxLength={16} />
            <Field label="Price ($)" type="number" min="0" step="0.01" value={f.price} onChange={set("price")} error={touched && errs.price} />
            <Field label="Old price ($, optional)" type="number" min="0" step="0.01" value={f.oldPrice} onChange={set("oldPrice")} error={touched && errs.oldPrice} />
            <Field label="Stock" type="number" min="0" step="1" value={f.stock} onChange={set("stock")} error={touched && errs.stock} />
            <Field label="Sizes (comma separated, optional)" value={f.sizes} onChange={set("sizes")} placeholder="S, M, L" />
            <Field className="span2" label="Colors" error={touched && errs.colors}>
              <div className="swatches">
                {Object.values(COLORS).map((c) => (
                  <button type="button" key={c.name} className={`swatch${f.colors.includes(c.name) ? " on" : ""}`} style={{ "--sw": c.hex }} title={c.name} aria-label={c.name} aria-pressed={f.colors.includes(c.name)} onClick={() => toggleColor(c.name)} />
                ))}
              </div>
            </Field>
            <Field className="span2" label="Description" textarea rows="3" value={f.description} onChange={set("description")} error={touched && errs.description} />
            <Field className="span2" label="Highlights (one per line)" textarea rows="3" value={f.features} onChange={set("features")} />
            <label className="check span2"><input type="checkbox" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} /> Show on the home page as featured</label>
            <div className="span2 row-gap"><button className="btn" type="submit">{f.id ? "Save changes" : "Add product"}</button><button type="button" className="btn btn--ghost" onClick={() => setF(null)}>Cancel</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}

/* ---------------- Orders ---------------- */
function Orders() {
  const { orders, setOrderStatus, toast } = useStore();
  const [status, setStatus] = useState("All");
  const [q, setQ] = useState("");
  const [view, setView] = useState(null);
  const list = orders.filter((o) => (status === "All" || o.status === status) && (!q || `${o.id} ${o.email} ${o.address.name}`.toLowerCase().includes(q.toLowerCase())));
  const current = view && orders.find((o) => o.id === view);
  return (
    <>
      <h1>Orders <small className="muted">({orders.length})</small></h1>
      <div className="toolbar">
        <input className="input" placeholder="Search by order, email or name..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" />
        <select className="input input--auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          {["All", ...ORDER_STATUSES].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="panel tablewrap">
        <table className="table">
          <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th><th aria-label="Actions" /></tr></thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id}>
                <td><b>{o.id}</b></td>
                <td>{fmtDate(o.createdAt)}</td>
                <td>{o.address.name}<small className="muted block">{o.email}</small></td>
                <td>{money(o.total)}</td>
                <td>
                  <select className="input input--auto input--sm" value={o.status} onChange={(e) => { setOrderStatus(o.id, e.target.value); toast(`${o.id} marked ${e.target.value}`); }} aria-label={`Status of ${o.id}`}>
                    {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td className="actions"><button className="icon-btn icon-btn--sm" onClick={() => setView(o.id)} aria-label={`View ${o.id}`}><Icon name="eye" size={16} /></button></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="6" className="muted center">No orders found</td></tr>}
          </tbody>
        </table>
      </div>
      {current && <Modal title={`Order ${current.id}`} onClose={() => setView(null)} wide><OrderDetail order={current} /></Modal>}
    </>
  );
}

/* ---------------- Customers ---------------- */
function Customers() {
  const { users, orders, user: me, updateUser, deleteUser, toast } = useStore();
  const [q, setQ] = useState("");
  const list = users.filter((u) => !q || `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <h1>Customers <small className="muted">({users.length})</small></h1>
      <div className="toolbar"><input className="input" placeholder="Search customers..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" /></div>
      <div className="panel tablewrap">
        <table className="table">
          <thead><tr><th>Customer</th><th>Joined</th><th>Orders</th><th>Spent</th><th>Role</th><th aria-label="Actions" /></tr></thead>
          <tbody>
            {list.map((u) => {
              const mine = orders.filter((o) => o.userId === u.id);
              const spent = round2(mine.filter((o) => o.status !== "Cancelled").reduce((a, o) => a + o.total, 0));
              const self = u.id === me.id;
              return (
                <tr key={u.id}>
                  <td><div className="cellprod"><span className="avatar avatar--sm">{u.name[0]}</span><div>{u.name}{self && <small className="muted"> (you)</small>}<small className="muted block">{u.email}</small></div></div></td>
                  <td>{fmtDate(u.createdAt)}</td>
                  <td>{mine.length}</td>
                  <td>{money(spent)}</td>
                  <td>
                    <select className="input input--auto input--sm" value={u.role} disabled={self} onChange={(e) => { updateUser(u.id, { role: e.target.value }); toast("Role updated"); }} aria-label={`Role of ${u.name}`}>
                      <option value="customer">Customer</option><option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="actions">
                    <button className="btn btn--ghost btn--sm" disabled={self} onClick={() => { updateUser(u.id, { blocked: !u.blocked }); toast(u.blocked ? "User unblocked" : "User blocked"); }}>{u.blocked ? "Unblock" : "Block"}</button>
                    <button className="icon-btn icon-btn--sm" disabled={self} onClick={() => { if (window.confirm(`Delete ${u.name}?`)) { deleteUser(u.id); toast("User deleted"); } }} aria-label={`Delete ${u.name}`}><Icon name="trash" size={16} /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------------- Coupons ---------------- */
function Coupons() {
  const { coupons, saveCoupon, deleteCoupon, toast } = useStore();
  const [f, setF] = useState(null);
  const [touched, setTouched] = useState(false);
  const errs = f && {
    code: /^[A-Za-z0-9]{3,16}$/.test(f.code.trim()) ? "" : "3-16 letters or numbers",
    value: f.freeShip && Number(f.value) === 0 ? "" : Number(f.value) > 0 && (f.type !== "percent" || Number(f.value) <= 100) ? "" : f.type === "percent" ? "Enter 1 to 100" : "Enter an amount above 0",
    minSubtotal: Number(f.minSubtotal) >= 0 ? "" : "Cannot be negative",
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault(); setTouched(true);
    if (Object.values(errs).some(Boolean)) return;
    const code = f.code.trim().toUpperCase();
    if (!f.oldCode && coupons.some((c) => c.code === code)) return toast("That code already exists", "err");
    saveCoupon({ ...f, code, value: Number(f.value), minSubtotal: Number(f.minSubtotal) || 0 });
    toast("Coupon saved"); setF(null);
  };
  const open = (c) => { setTouched(false); setF(c ? { ...c, oldCode: c.code } : { code: "", type: "percent", value: "10", minSubtotal: "0", freeShip: false, active: true, note: "" }); };
  return (
    <>
      <div className="section__head"><h1>Coupons</h1><button className="btn btn--sm" onClick={() => open(null)}><Icon name="plus" size={16} /> New coupon</button></div>
      <div className="panel tablewrap">
        <table className="table">
          <thead><tr><th>Code</th><th>Discount</th><th>Minimum</th><th>Status</th><th aria-label="Actions" /></tr></thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.code}>
                <td><b className="code">{c.code}</b><small className="muted block">{c.note}</small></td>
                <td>{c.type === "percent" ? `${c.value}% off` : c.value > 0 ? `${money(c.value)} off` : ""}{c.freeShip ? " + free shipping" : ""}</td>
                <td>{c.minSubtotal ? money(c.minSubtotal) : "None"}</td>
                <td><button className={`chip ${c.active ? "chip--delivered" : "chip--cancelled"} chip--btn`} onClick={() => saveCoupon({ ...c, active: !c.active })}>{c.active ? "Active" : "Disabled"}</button></td>
                <td className="actions">
                  <button className="icon-btn icon-btn--sm" onClick={() => open(c)} aria-label={`Edit ${c.code}`}><Icon name="edit" size={16} /></button>
                  <button className="icon-btn icon-btn--sm" onClick={() => { if (window.confirm(`Delete ${c.code}?`)) deleteCoupon(c.code); }} aria-label={`Delete ${c.code}`}><Icon name="trash" size={16} /></button>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && <tr><td colSpan="5" className="muted center">No coupons yet</td></tr>}
          </tbody>
        </table>
      </div>
      {f && (
        <Modal title={f.oldCode ? "Edit coupon" : "New coupon"} onClose={() => setF(null)}>
          <form className="form-grid" onSubmit={submit} noValidate>
            <Field label="Code" value={f.code} onChange={set("code")} error={touched && errs.code} />
            <Field label="Type"><select className="input" value={f.type} onChange={set("type")}><option value="percent">Percent off</option><option value="fixed">Fixed amount off</option></select></Field>
            <Field label={f.type === "percent" ? "Percent (%)" : "Amount ($)"} type="number" min="0" value={f.value} onChange={set("value")} error={touched && errs.value} />
            <Field label="Minimum subtotal ($)" type="number" min="0" value={f.minSubtotal} onChange={set("minSubtotal")} error={touched && errs.minSubtotal} />
            <Field className="span2" label="Note" value={f.note} onChange={set("note")} maxLength={60} />
            <label className="check"><input type="checkbox" checked={f.freeShip} onChange={(e) => setF({ ...f, freeShip: e.target.checked })} /> Free standard shipping</label>
            <label className="check"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Active</label>
            <div className="span2 row-gap"><button className="btn" type="submit">Save coupon</button><button type="button" className="btn btn--ghost" onClick={() => setF(null)}>Cancel</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}

/* ---------------- Settings ---------------- */
function Settings() {
  const db = useStore();
  const exportData = () => {
    const data = { products: db.products, orders: db.orders, coupons: db.coupons, reviews: db.reviews, users: db.users.map(({ passHash, ...u }) => u) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "raining-store-data.json" });
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <h1>Settings</h1>
      <div className="panel">
        <h3>Where is my data?</h3>
        <p className="muted">Everything lives in this browser. Products, orders, users, coupons and reviews are in <b>localStorage</b>. The login session and recently viewed items are in <b>cookies</b>. There is no server.</p>
        <div className="row-gap"><button className="btn btn--ghost" onClick={exportData}>Export data (JSON)</button></div>
      </div>
      <div className="panel">
        <h3>Reset demo data</h3>
        <p className="muted">Restores the original 40 products, demo users, orders and coupons, and logs you out. This cannot be undone.</p>
        <button className="btn btn--danger" onClick={() => { if (window.confirm("Reset all store data to the demo defaults?")) { db.resetData(); window.location.hash = "/"; } }}>Reset everything</button>
      </div>
    </>
  );
}
