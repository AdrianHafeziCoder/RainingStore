import { money, fmtDateTime } from "../lib/format";
import ProductArt from "./ProductArt";
import { Link } from "../lib/router";

export function StatusChip({ status }) {
  return <span className={`chip chip--${status.toLowerCase()}`}>{status}</span>;
}

export default function OrderDetail({ order }) {
  const a = order.address;
  return (
    <div className="odetail">
      <ul className="olines">
        {order.items.map((i, k) => (
          <li key={k}>
            <Link to={`/product/${i.pid}`} className="olines__img"><ProductArt icon={i.icon} hue={i.hue} color="#38bdf8" /></Link>
            <div>
              <b>{i.name}</b>
              <small>{[i.color, i.size && `Size ${i.size}`, `Qty ${i.qty}`].filter(Boolean).join(" / ")}</small>
            </div>
            <strong>{money(i.price * i.qty)}</strong>
          </li>
        ))}
      </ul>
      <div className="odetail__grid">
        <div>
          <h4>Shipping to</h4>
          <p>{a.name}<br />{a.line1}<br />{a.city} {a.zip}<br />{a.country}<br />{a.phone}</p>
          <h4>Payment</h4>
          <p>{order.payment.brand} ending {order.payment.last4}</p>
          <h4>Contact</h4>
          <p>{order.email}</p>
        </div>
        <div>
          <h4>Summary</h4>
          <dl className="totals">
            <div><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="totals__disc"><dt>Discount {order.coupon && `(${order.coupon})`}</dt><dd>-{money(order.discount)}</dd></div>}
            <div><dt>Shipping</dt><dd>{order.shipping.cost === 0 ? "Free" : money(order.shipping.cost)}</dd></div>
            <div><dt>Tax</dt><dd>{money(order.tax)}</dd></div>
            <div className="totals__sum"><dt>Total</dt><dd>{money(order.total)}</dd></div>
          </dl>
          <h4>Timeline</h4>
          <ol className="timeline">
            {order.history.map((h, i) => (
              <li key={i}><StatusChip status={h.status} /><small>{fmtDateTime(h.at)}</small></li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
