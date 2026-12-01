import { useState } from "react";
import gsap from "gsap";
import { Link, navigate } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { calcTotals, SHIPPING } from "../lib/db";
import { money } from "../lib/format";
import { Field, RX, luhn, cardBrand, expiryOk } from "../components/Field";
import { Icon } from "../components/Icons";
import ProductArt from "../components/ProductArt";
import { CouponBox, Totals } from "./Cart";

const COUNTRIES = ["United States", "Canada", "United Kingdom", "France", "Germany", "Spain", "Italy", "Australia", "Japan"];

export default function Checkout() {
  const { cart, cartSubtotal, coupon, user, placeOrder, saveAddress, toast } = useStore();
  const saved = user?.addresses || [];
  const def = saved.find((a) => a.isDefault) || saved[0];

  const [email, setEmail] = useState(user?.email || "");
  const [addrId, setAddrId] = useState(def?.id || "new");
  const [addr, setAddr] = useState({ name: user?.name || "", phone: user?.phone || "", line1: "", city: "", zip: "", country: "United States" });
  const [remember, setRemember] = useState(true);
  const [method, setMethod] = useState("standard");
  const [card, setCard] = useState({ number: "", name: "", exp: "", cvc: "" });
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);

  if (!cart.length)
    return (
      <div className="container section">
        <div className="empty empty--panel">
          <Icon name="bag" size={44} />
          <p>Your cart is empty, nothing to check out.</p>
          <Link to="/shop" className="btn">Go shopping</Link>
        </div>
      </div>
    );

  const useSaved = addrId !== "new" && saved.find((a) => a.id === addrId);
  const shipTo = useSaved || addr;

  const errs = {
    email: RX.email.test(email) ? "" : "Enter a valid email address",
    name: RX.person.test(shipTo.name || "") ? "" : "Enter the recipient name",
    phone: RX.phone.test(shipTo.phone || "") ? "" : "Enter a valid phone number",
    line1: (shipTo.line1 || "").trim().length >= 5 ? "" : "Enter your street address",
    city: RX.person.test(shipTo.city || "") ? "" : "Enter your city",
    zip: RX.zip.test(shipTo.zip || "") ? "" : "Enter a valid ZIP / postal code",
    number: luhn(card.number) ? "" : "Enter a valid card number",
    cname: RX.person.test(card.name) ? "" : "Name on card is required",
    exp: expiryOk(card.exp) ? "" : "Use MM/YY (not expired)",
    cvc: RX.cvc.test(card.cvc) ? "" : "3 or 4 digits",
  };
  const show = (k) => touched[k] && errs[k];
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  const setA = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });

  const fmtCard = (v) => v.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
  const fmtExp = (v) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  const submit = (e) => {
    e.preventDefault();
    const keys = Object.keys(errs).filter((k) => !(useSaved && ["name", "phone", "line1", "city", "zip"].includes(k)));
    setTouched(Object.fromEntries(keys.map((k) => [k, true])));
    if (keys.some((k) => errs[k])) {
      toast("Please fix the highlighted fields", "err");
      gsap.fromTo(".checkout form", { x: -8 }, { x: 0, duration: 0.6, ease: "elastic.out(1,0.3)" });
      return;
    }
    setBusy(true);
    setTimeout(() => {
      const address = { name: shipTo.name.trim(), phone: shipTo.phone.trim(), line1: shipTo.line1.trim(), city: shipTo.city.trim(), zip: shipTo.zip.trim(), country: shipTo.country };
      const r = placeOrder({
        email, address, method,
        payment: { brand: cardBrand(card.number), last4: card.number.replace(/\s/g, "").slice(-4) },
      });
      setBusy(false);
      if (!r.ok) return toast(r.error, "err");
      if (user && !useSaved && remember) saveAddress({ ...address, label: "Home", isDefault: saved.length === 0 });
      navigate(`/order/${r.order.id}?new=1`);
    }, 700);
  };

  const t = calcTotals(cartSubtotal, coupon, method);

  return (
    <div className="container section checkout">
      <h1>Checkout</h1>
      {!user && <p className="notice">Have an account? <Link to="/login">Log in</Link> to use your saved addresses. Or continue as a guest.</p>}
      <div className="cols">
        <form className="cols__main" onSubmit={submit} noValidate>
          <section className="panel">
            <h3><span className="step">1</span> Contact</h3>
            <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={blur("email")} error={show("email")} autoComplete="email" />
          </section>

          <section className="panel">
            <h3><span className="step">2</span> Shipping address</h3>
            {saved.length > 0 && (
              <div className="addr-pick">
                {saved.map((a) => (
                  <label key={a.id} className={`choice${addrId === a.id ? " on" : ""}`}>
                    <input type="radio" name="addr" checked={addrId === a.id} onChange={() => setAddrId(a.id)} />
                    <span><b>{a.label || "Address"}</b>{a.name}, {a.line1}, {a.city} {a.zip}</span>
                  </label>
                ))}
                <label className={`choice${addrId === "new" ? " on" : ""}`}>
                  <input type="radio" name="addr" checked={addrId === "new"} onChange={() => setAddrId("new")} />
                  <span><b>New address</b>Ship somewhere else</span>
                </label>
              </div>
            )}
            {!useSaved && (
              <div className="form-grid">
                <Field label="Full name" value={addr.name} onChange={setA("name")} onBlur={blur("name")} error={show("name")} autoComplete="name" />
                <Field label="Phone" value={addr.phone} onChange={setA("phone")} onBlur={blur("phone")} error={show("phone")} autoComplete="tel" inputMode="tel" />
                <Field className="span2" label="Street address" value={addr.line1} onChange={setA("line1")} onBlur={blur("line1")} error={show("line1")} autoComplete="address-line1" />
                <Field label="City" value={addr.city} onChange={setA("city")} onBlur={blur("city")} error={show("city")} autoComplete="address-level2" />
                <Field label="ZIP / postal code" value={addr.zip} onChange={setA("zip")} onBlur={blur("zip")} error={show("zip")} autoComplete="postal-code" />
                <Field label="Country" className="span2">
                  <select className="input" value={addr.country} onChange={setA("country")} autoComplete="country-name">
                    {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                {user && <label className="check span2"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Save this address to my account</label>}
              </div>
            )}
          </section>

          <section className="panel">
            <h3><span className="step">3</span> Delivery</h3>
            <div className="choices">
              {Object.entries(SHIPPING).map(([k, v]) => {
                const cost = calcTotals(cartSubtotal, coupon, k).shipping;
                return (
                  <label key={k} className={`choice${method === k ? " on" : ""}`}>
                    <input type="radio" name="ship" checked={method === k} onChange={() => setMethod(k)} />
                    <span><b>{v.label}</b></span>
                    <strong>{cost === 0 ? "Free" : money(cost)}</strong>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <h3><span className="step">4</span> Payment</h3>
            <p className="muted small">Demo shop: no payment is processed. Use test card <b>4242 4242 4242 4242</b>, any future date and any CVC. Only the card brand and last 4 digits are stored.</p>
            <div className="form-grid">
              <Field className="span2" label="Card number" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={card.number}
                onChange={(e) => setCard({ ...card, number: fmtCard(e.target.value) })} onBlur={blur("number")} error={show("number")} />
              <Field className="span2" label="Name on card" autoComplete="cc-name" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} onBlur={blur("cname")} error={show("cname")} />
              <Field label="Expiry (MM/YY)" inputMode="numeric" autoComplete="cc-exp" placeholder="08/29" value={card.exp}
                onChange={(e) => setCard({ ...card, exp: fmtExp(e.target.value) })} onBlur={blur("exp")} error={show("exp")} />
              <Field label="CVC" inputMode="numeric" autoComplete="cc-csc" maxLength={4} value={card.cvc}
                onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "") })} onBlur={blur("cvc")} error={show("cvc")} />
            </div>
          </section>

          <button className="btn btn--lg btn--block checkout__submit" type="submit" disabled={busy}>
            <Icon name="lock" size={18} /> {busy ? "Placing order..." : `Pay ${money(t.total)}`}
          </button>
        </form>

        <aside className="cols__side panel sticky">
          <h3>Your order</h3>
          <ul className="mini-list mini-list--flat">
            {cart.map((l) => (
              <li key={l.key} className="mini">
                <div className="mini__img"><ProductArt icon={l.product.icon} hue={l.product.hue} color={l.product.colors.find((c) => c.name === l.color)?.hex || l.product.colors[0]?.hex} /><i className="count">{l.qty}</i></div>
                <div className="mini__info"><b>{l.product.name}</b><small>{[l.color, l.size].filter(Boolean).join(" / ")}</small></div>
                <strong>{money(l.total)}</strong>
              </li>
            ))}
          </ul>
          <CouponBox />
          <Totals method={method} />
        </aside>
      </div>
    </div>
  );
}
