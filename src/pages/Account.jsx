import { useState } from "react";
import { Link } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { money, fmtDate, round2 } from "../lib/format";
import { Field, Modal, RX } from "../components/Field";
import { Icon } from "../components/Icons";
import DashLayout, { Stat } from "../components/DashLayout";
import OrderDetail, { StatusChip } from "../components/OrderDetail";
import ProductCard from "../components/ProductCard";
import ProductArt from "../components/ProductArt";
import { ORDER_STATUSES } from "../lib/db";

const TABS = [
  ["overview", "Overview", "grid"],
  ["orders", "Orders", "box"],
  ["wishlist", "Wishlist", "heart"],
  ["addresses", "Addresses", "pin"],
  ["profile", "Profile & security", "user"],
];

export default function Account({ tab = "overview" }) {
  const { user } = useStore();
  const t = TABS.some(([k]) => k === tab) ? tab : "overview";
  return (
    <DashLayout title="My account" subtitle={user.email} base="/account" tabs={TABS} tab={t}>
      {t === "overview" && <Overview />}
      {t === "orders" && <Orders />}
      {t === "wishlist" && <WishTab />}
      {t === "addresses" && <Addresses />}
      {t === "profile" && <Profile />}
    </DashLayout>
  );
}

function Overview() {
  const { user, orders, wish, recent, productMap } = useStore();
  const mine = orders.filter((o) => o.userId === user.id);
  const spent = round2(mine.filter((o) => o.status !== "Cancelled").reduce((a, o) => a + o.total, 0));
  const open = mine.filter((o) => o.status === "Processing" || o.status === "Shipped").length;
  const seen = recent.map((id) => productMap[id]).filter(Boolean).slice(0, 4);
  return (
    <>
      <h1>Welcome back, {user.name.split(" ")[0]}</h1>
      <div className="stats">
        <Stat icon="box" label="Orders" value={mine.length} />
        <Stat icon="dollar" label="Total spent" value={money(spent)} />
        <Stat icon="truck" label="In progress" value={open} />
        <Stat icon="heart" label="Wishlist" value={wish.length} />
      </div>
      <div className="panel">
        <div className="section__head"><h3>Recent orders</h3><Link to="/account/orders" className="more">All orders <Icon name="right" size={16} /></Link></div>
        {mine.length === 0 ? <p className="muted">No orders yet. <Link to="/shop">Start shopping</Link></p> : (
          <ul className="rows">
            {mine.slice(0, 3).map((o) => (
              <li key={o.id}>
                <Link to={`/order/${o.id}`}><b>{o.id}</b></Link>
                <span className="muted">{fmtDate(o.createdAt)}</span>
                <StatusChip status={o.status} />
                <strong>{money(o.total)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
      {seen.length > 0 && (
        <div className="panel">
          <h3>Recently viewed</h3>
          <div className="grid grid--4">{seen.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </div>
      )}
    </>
  );
}

function Orders() {
  const { user, orders, cancelOrder, toast } = useStore();
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(null);
  const mine = orders.filter((o) => o.userId === user.id && (filter === "All" || o.status === filter));
  return (
    <>
      <div className="section__head"><h1>My orders</h1>
        <select className="input input--auto" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          {["All", ...ORDER_STATUSES].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {mine.length === 0 && <div className="empty empty--panel"><Icon name="box" size={44} /><p>No orders found</p><Link to="/shop" className="btn">Shop now</Link></div>}
      {mine.map((o) => (
        <article key={o.id} className="panel order">
          <button className="order__row" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
            <div className="order__thumbs">{o.items.slice(0, 3).map((i, k) => <ProductArt key={k} icon={i.icon} hue={i.hue} color="#38bdf8" />)}</div>
            <div className="order__meta"><b>{o.id}</b><small>{fmtDate(o.createdAt)} / {o.items.reduce((a, i) => a + i.qty, 0)} items</small></div>
            <StatusChip status={o.status} />
            <strong>{money(o.total)}</strong>
            <Icon name="down" size={18} className={open === o.id ? "flip" : ""} />
          </button>
          {open === o.id && (
            <>
              <OrderDetail order={o} />
              {o.status === "Processing" && (
                <button className="btn btn--danger btn--sm" onClick={() => { if (window.confirm("Cancel this order?")) { cancelOrder(o.id); toast("Order cancelled"); } }}>Cancel order</button>
              )}
            </>
          )}
        </article>
      ))}
    </>
  );
}

function WishTab() {
  const { wish, productMap } = useStore();
  const items = wish.map((id) => productMap[id]).filter(Boolean);
  return (
    <>
      <h1>Wishlist</h1>
      {items.length === 0 ? <div className="empty empty--panel"><Icon name="heart" size={44} /><p>Your wishlist is empty</p><Link to="/shop" className="btn">Browse products</Link></div>
        : <div className="grid grid--3">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </>
  );
}

const EMPTY_ADDR = { label: "Home", name: "", phone: "", line1: "", city: "", zip: "", country: "United States", isDefault: false };

function Addresses() {
  const { user, saveAddress, deleteAddress, toast } = useStore();
  const [edit, setEdit] = useState(null);
  const [touched, setTouched] = useState(false);
  const list = user.addresses || [];
  const errs = edit && {
    name: RX.person.test(edit.name) ? "" : "Enter the recipient name",
    phone: RX.phone.test(edit.phone) ? "" : "Enter a valid phone number",
    line1: edit.line1.trim().length >= 5 ? "" : "Enter your street address",
    city: RX.person.test(edit.city) ? "" : "Enter your city",
    zip: RX.zip.test(edit.zip) ? "" : "Enter a valid ZIP / postal code",
  };
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value });
  const save = (e) => {
    e.preventDefault();
    setTouched(true);
    if (Object.values(errs).some(Boolean)) return;
    saveAddress(edit);
    setEdit(null); setTouched(false);
    toast("Address saved");
  };
  return (
    <>
      <div className="section__head"><h1>Addresses</h1><button className="btn btn--sm" onClick={() => { setEdit({ ...EMPTY_ADDR, name: user.name, phone: user.phone, isDefault: list.length === 0 }); setTouched(false); }}><Icon name="plus" size={16} /> Add address</button></div>
      {list.length === 0 && <div className="empty empty--panel"><Icon name="pin" size={44} /><p>No saved addresses yet</p></div>}
      <div className="cards2">
        {list.map((a) => (
          <div key={a.id} className="panel addr">
            <div className="addr__head"><b>{a.label || "Address"}</b>{a.isDefault && <span className="chip chip--delivered">Default</span>}</div>
            <p>{a.name}<br />{a.line1}<br />{a.city} {a.zip}<br />{a.country}<br />{a.phone}</p>
            <div className="row-gap">
              <button className="btn btn--ghost btn--sm" onClick={() => { setEdit({ ...a }); setTouched(false); }}><Icon name="edit" size={14} /> Edit</button>
              {!a.isDefault && <button className="btn btn--ghost btn--sm" onClick={() => saveAddress({ ...a, isDefault: true })}>Make default</button>}
              <button className="btn btn--ghost btn--sm" onClick={() => { if (window.confirm("Delete this address?")) deleteAddress(a.id); }}><Icon name="trash" size={14} /></button>
            </div>
          </div>
        ))}
      </div>
      {edit && (
        <Modal title={edit.id ? "Edit address" : "New address"} onClose={() => setEdit(null)}>
          <form onSubmit={save} noValidate className="form-grid">
            <Field className="span2" label="Label (Home, Work...)" value={edit.label} onChange={set("label")} maxLength={20} />
            <Field label="Full name" value={edit.name} onChange={set("name")} error={touched && errs.name} />
            <Field label="Phone" value={edit.phone} onChange={set("phone")} error={touched && errs.phone} />
            <Field className="span2" label="Street address" value={edit.line1} onChange={set("line1")} error={touched && errs.line1} />
            <Field label="City" value={edit.city} onChange={set("city")} error={touched && errs.city} />
            <Field label="ZIP / postal code" value={edit.zip} onChange={set("zip")} error={touched && errs.zip} />
            <Field className="span2" label="Country" value={edit.country} onChange={set("country")} />
            <label className="check span2"><input type="checkbox" checked={!!edit.isDefault} onChange={(e) => setEdit({ ...edit, isDefault: e.target.checked })} /> Use as default address</label>
            <div className="span2 row-gap"><button className="btn" type="submit">Save address</button><button className="btn btn--ghost" type="button" onClick={() => setEdit(null)}>Cancel</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Profile() {
  const { user, updateProfile, changePassword, toast } = useStore();
  const [p, setP] = useState({ name: user.name, phone: user.phone || "" });
  const [pw, setPw] = useState({ cur: "", next: "", again: "" });
  const [t1, setT1] = useState(false);
  const [t2, setT2] = useState(false);
  const e1 = { name: RX.fullName.test(p.name.trim()) ? "" : "Name must be 3 to 30 letters", phone: !p.phone || RX.phone.test(p.phone) ? "" : "Enter a valid phone number" };
  const e2 = {
    cur: pw.cur ? "" : "Enter your current password",
    next: RX.password.test(pw.next) ? "" : "At least 8 characters with an uppercase letter, a lowercase letter and a number",
    again: pw.again === pw.next ? "" : "Passwords do not match",
  };
  const saveProfile = (e) => {
    e.preventDefault(); setT1(true);
    if (Object.values(e1).some(Boolean)) return;
    updateProfile(p); toast("Profile updated");
  };
  const savePw = (e) => {
    e.preventDefault(); setT2(true);
    if (Object.values(e2).some(Boolean)) return;
    const r = changePassword(pw.cur, pw.next);
    if (!r.ok) return toast(r.error, "err");
    setPw({ cur: "", next: "", again: "" }); setT2(false); toast("Password changed");
  };
  return (
    <>
      <h1>Profile & security</h1>
      <form className="panel form-grid" onSubmit={saveProfile} noValidate>
        <h3 className="span2">Personal details</h3>
        <Field label="Full name" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} error={t1 && e1.name} autoComplete="name" />
        <Field label="Phone" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} error={t1 && e1.phone} autoComplete="tel" />
        <Field className="span2" label="Email" value={user.email} readOnly hint="Your email is your login and cannot be changed." />
        <div className="span2"><button className="btn" type="submit">Save changes</button></div>
      </form>
      <form className="panel form-grid" onSubmit={savePw} noValidate>
        <h3 className="span2">Change password</h3>
        <Field className="span2" label="Current password" type="password" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} error={t2 && e2.cur} autoComplete="current-password" />
        <Field label="New password" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} error={t2 && e2.next} autoComplete="new-password" />
        <Field label="Repeat new password" type="password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} error={t2 && e2.again} autoComplete="new-password" />
        <div className="span2"><button className="btn" type="submit">Update password</button></div>
      </form>
    </>
  );
}
