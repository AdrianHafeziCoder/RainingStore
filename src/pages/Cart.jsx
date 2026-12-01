import { useState } from "react";
import { Link } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { calcTotals, FREE_SHIPPING_FROM } from "../lib/db";
import { money } from "../lib/format";
import { Icon } from "../components/Icons";
import ProductArt from "../components/ProductArt";

export function CouponBox() {
  const { coupon, applyCoupon, removeCoupon, toast } = useStore();
  const [code, setCode] = useState("");
  const apply = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    const r = applyCoupon(code);
    if (!r.ok) return toast(r.error, "err");
    toast(`Coupon ${r.coupon.code} applied`);
    setCode("");
  };
  return coupon ? (
    <div className="coupon coupon--on">
      <span><Icon name="tag" size={16} /> <b>{coupon.code}</b> applied</span>
      <button className="link-btn" onClick={removeCoupon}>Remove</button>
    </div>
  ) : (
    <form className="coupon" onSubmit={apply}>
      <input className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code (try RAIN10)" aria-label="Coupon code" />
      <button className="btn btn--sm btn--ghost" type="submit">Apply</button>
    </form>
  );
}

export function Totals({ method = "standard" }) {
  const { cartSubtotal, coupon } = useStore();
  const t = calcTotals(cartSubtotal, coupon, method);
  return (
    <dl className="totals">
      <div><dt>Subtotal</dt><dd>{money(t.subtotal)}</dd></div>
      {t.discount > 0 && <div className="totals__disc"><dt>Discount ({coupon.code})</dt><dd>-{money(t.discount)}</dd></div>}
      <div><dt>Shipping</dt><dd>{t.shipping === 0 ? "Free" : money(t.shipping)}</dd></div>
      <div><dt>Tax (8%)</dt><dd>{money(t.tax)}</dd></div>
      <div className="totals__sum"><dt>Total</dt><dd>{money(t.total)}</dd></div>
    </dl>
  );
}

export default function Cart() {
  const { cart, setQty, removeLine, clearCart, cartSubtotal } = useStore();
  if (!cart.length)
    return (
      <div className="container section">
        <h1>Your cart</h1>
        <div className="empty empty--panel">
          <Icon name="bag" size={44} />
          <p>Your cart is empty</p>
          <Link to="/shop" className="btn">Continue shopping</Link>
        </div>
      </div>
    );
  const left = Math.max(0, FREE_SHIPPING_FROM - cartSubtotal);
  return (
    <div className="container section">
      <div className="section__head"><h1>Your cart</h1><button className="link-btn" onClick={clearCart}>Clear cart</button></div>
      <div className="cols">
        <div className="cols__main">
          <p className="notice"><Icon name="truck" size={16} /> {left > 0 ? <>Add <b>{money(left)}</b> more to get free shipping.</> : <>Your order qualifies for <b>free shipping</b>.</>}</p>
          <ul className="lines">
            {cart.map((l) => (
              <li key={l.key} className="line panel">
                <Link to={`/product/${l.pid}`} className="line__img"><ProductArt icon={l.product.icon} hue={l.product.hue} color={l.product.colors.find((c) => c.name === l.color)?.hex || l.product.colors[0]?.hex} /></Link>
                <div className="line__info">
                  <Link to={`/product/${l.pid}`}><b>{l.product.name}</b></Link>
                  <small>{[l.color, l.size && `Size ${l.size}`].filter(Boolean).join(" / ")}</small>
                  <small>{money(l.product.price)} each</small>
                  {l.qty >= l.product.stock && <small className="warn">Max stock reached</small>}
                </div>
                <div className="qty">
                  <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease"><Icon name="minus" size={14} /></button>
                  <span>{l.qty}</span>
                  <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase" disabled={l.qty >= l.product.stock}><Icon name="plus" size={14} /></button>
                </div>
                <strong className="line__total">{money(l.total)}</strong>
                <button className="icon-btn icon-btn--sm" onClick={() => removeLine(l.key)} aria-label="Remove item"><Icon name="trash" size={18} /></button>
              </li>
            ))}
          </ul>
        </div>
        <aside className="cols__side panel sticky">
          <h3>Order summary</h3>
          <CouponBox />
          <Totals />
          <Link to="/checkout" className="btn btn--lg btn--block">Checkout</Link>
          <Link to="/shop" className="btn btn--ghost btn--block">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
