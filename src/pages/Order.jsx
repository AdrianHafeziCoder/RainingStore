import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Link } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { fmtDate } from "../lib/format";
import { Icon } from "../components/Icons";
import OrderDetail, { StatusChip } from "../components/OrderDetail";
import NotFound from "./NotFound";

export default function Order({ id, query }) {
  const { orders, user, isAdmin } = useStore();
  const order = orders.find((o) => o.id === id);
  const ref = useRef(null);
  const fresh = query.new === "1";
  useEffect(() => {
    if (fresh && ref.current) gsap.from(ref.current.querySelector(".thanks__icon"), { scale: 0, rotate: -90, duration: 0.8, ease: "back.out(2)" });
  }, [fresh]);

  if (!order) return <NotFound title="Order not found" />;
  const allowed = !order.userId || isAdmin || order.userId === user?.id || fresh;
  if (!allowed) return <NotFound title="Order not found" />;

  return (
    <div className="container section" ref={ref}>
      {fresh && (
        <div className="thanks panel">
          <span className="thanks__icon"><Icon name="check" size={34} strokeWidth={2.5} /></span>
          <h1>Thank you for your order!</h1>
          <p className="muted">We sent a confirmation to <b>{order.email}</b>. Your gear is being packed.</p>
        </div>
      )}
      <div className="panel">
        <div className="order__head">
          <div>
            <h2>Order {order.id}</h2>
            <p className="muted">Placed on {fmtDate(order.createdAt)}</p>
          </div>
          <StatusChip status={order.status} />
        </div>
        <OrderDetail order={order} />
      </div>
      <div className="row-gap center">
        {user && <Link to="/account/orders" className="btn btn--ghost">My orders</Link>}
        <Link to="/shop" className="btn">Continue shopping</Link>
      </div>
    </div>
  );
}
