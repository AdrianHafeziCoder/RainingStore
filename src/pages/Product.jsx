import { useEffect, useState } from "react";
import { Link, navigate } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { money, fmtDate } from "../lib/format";
import { Icon, Stars } from "../components/Icons";
import ProductArt from "../components/ProductArt";
import ProductCard from "../components/ProductCard";
import NotFound from "./NotFound";

export default function Product({ id }) {
  const { products, productMap, reviews, user, wish, toggleWish, addToCart, trackView, ratingOf, addReview, deleteReview, isAdmin, toast, setCartOpen } = useStore();
  const p = productMap[id];
  const [color, setColor] = useState(0);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("details");
  const [stars, setStars] = useState(5);
  const [text, setText] = useState("");

  useEffect(() => {
    setColor(0); setSize(""); setQty(1); setTab("details");
    if (p) trackView(p.id);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) return <NotFound title="Product not found" />;

  const { avg, count } = ratingOf(p);
  const revs = reviews.filter((r) => r.pid === p.id);
  const col = p.colors[color] || p.colors[0];
  const sale = p.oldPrice && p.oldPrice > p.price;
  const out = p.stock <= 0;
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const liked = wish.includes(p.id);

  const add = () => addToCart(p.id, qty, { color: col?.name, size });
  const buyNow = () => { if (addToCart(p.id, qty, { color: col?.name, size })) { setCartOpen(false); navigate("/checkout"); } };

  const submit = (e) => {
    e.preventDefault();
    if (text.trim().length < 5) return toast("Please write at least 5 characters", "err");
    const r = addReview(p.id, { rating: stars, text });
    if (!r.ok) return toast(r.error, "err");
    setText(""); setStars(5); toast("Thanks for your review!");
  };

  return (
    <div className="container pdp">
      <div className="crumbs">
        <Link to="/">Home</Link><Icon name="right" size={14} />
        <Link to={`/shop?cat=${encodeURIComponent(p.category)}`}>{p.category}</Link><Icon name="right" size={14} />
        <span>{p.name}</span>
      </div>

      <div className="pdp__top">
        <div className="pdp__gallery">
          <div className="pdp__main"><ProductArt icon={p.icon} hue={p.hue} color={col?.hex} /></div>
          {p.colors.length > 1 && (
            <div className="pdp__thumbs">
              {p.colors.map((c, i) => (
                <button key={c.name} className={i === color ? "on" : ""} onClick={() => setColor(i)} aria-label={`${c.name} view`}>
                  <ProductArt icon={p.icon} hue={p.hue} color={c.hex} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp__info">
          <span className="pcard__cat">{p.category}</span>
          <h1>{p.name}</h1>
          <button className="rate-link" onClick={() => setTab("reviews")}>
            <Stars value={avg} /> <span>{avg || "New"} ({count} reviews)</span>
          </button>
          <div className="price price--lg">
            <strong>{money(p.price)}</strong>
            {sale && <><s>{money(p.oldPrice)}</s><span className="badge badge--sale">Save {money(p.oldPrice - p.price)}</span></>}
          </div>
          <p className="pdp__desc">{p.description}</p>

          {p.colors.length > 0 && (
            <div className="opt">
              <h4>Color: <b>{col?.name}</b></h4>
              <div className="swatches">
                {p.colors.map((c, i) => (
                  <button key={c.name} className={`swatch${i === color ? " on" : ""}`} style={{ "--sw": c.hex }} onClick={() => setColor(i)} aria-label={c.name} aria-pressed={i === color} />
                ))}
              </div>
            </div>
          )}
          {p.sizes.length > 0 && (
            <div className="opt">
              <h4>Size {size && <>: <b>{size}</b></>}</h4>
              <div className="sizes">
                {p.sizes.map((s) => (
                  <button key={s} className={`size${s === size ? " on" : ""}`} onClick={() => setSize(s)} aria-pressed={s === size}>{s}</button>
                ))}
              </div>
            </div>
          )}

          <p className={`stock${out ? " stock--out" : p.stock <= 10 ? " stock--low" : ""}`}>
            {out ? "Out of stock" : p.stock <= 10 ? `Only ${p.stock} left in stock` : "In stock and ready to ship"}
          </p>

          <div className="buy">
            <div className="qty qty--lg">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Icon name="minus" size={16} /></button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(p.stock || 1, qty + 1))} aria-label="Increase"><Icon name="plus" size={16} /></button>
            </div>
            <button className="btn btn--lg buy__add" disabled={out} onClick={add}><Icon name="bag" size={18} /> Add to cart</button>
            <button className={`icon-btn icon-btn--box${liked ? " on" : ""}`} onClick={() => toggleWish(p.id)} aria-label="Wishlist" aria-pressed={liked}>
              <Icon name="heart" fill={liked ? "currentColor" : "none"} />
            </button>
          </div>
          <button className="btn btn--ghost btn--block" disabled={out} onClick={buyNow}>Buy it now</button>

          <ul className="assure">
            <li><Icon name="truck" size={18} /> Free shipping over $75</li>
            <li><Icon name="refresh" size={18} /> 30-day returns</li>
            <li><Icon name="shield" size={18} /> Secure checkout</li>
          </ul>
        </div>
      </div>

      <div className="tabs-line" role="tablist">
        {[["details", "Details"], ["reviews", `Reviews (${count})`]].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === "details" ? (
        <div className="panel pdp__details">
          <h3>Highlights</h3>
          <ul className="ticks">{p.features.map((f) => <li key={f}><Icon name="check" size={16} /> {f}</li>)}</ul>
          <h3>About this product</h3>
          <p>{p.description}</p>
        </div>
      ) : (
        <div className="reviews">
          <div className="panel reviews__sum">
            <strong>{avg || "-"}</strong>
            <Stars value={avg} size={18} />
            <span>{count} reviews</span>
          </div>
          <div className="reviews__list">
            <form className="panel rform" onSubmit={submit}>
              <h3>Write a review</h3>
              {!user && <p className="muted"><Link to="/login">Log in</Link> to share your thoughts.</p>}
              <div className="rform__stars" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setStars(n)} aria-label={`${n} stars`} aria-checked={stars === n} role="radio">
                    <Icon name="star" size={24} fill={stars >= n ? "currentColor" : "none"} className={stars >= n ? "star on" : "star"} />
                  </button>
                ))}
              </div>
              <textarea className="input" rows="3" placeholder="What did you think?" value={text} onChange={(e) => setText(e.target.value)} disabled={!user} maxLength={400} />
              <button className="btn btn--sm" type="submit" disabled={!user}>Post review</button>
            </form>
            {revs.length === 0 && <p className="muted">No written reviews yet. Be the first!</p>}
            {revs.map((r) => (
              <article key={r.id} className="panel review">
                <header>
                  <span className="avatar avatar--sm">{r.name[0]}</span>
                  <div><b>{r.name}</b><small>{fmtDate(r.createdAt)}</small></div>
                  <Stars value={r.rating} />
                  {(isAdmin || r.userId === user?.id) && (
                    <button className="icon-btn icon-btn--sm" onClick={() => deleteReview(r.id)} aria-label="Delete review"><Icon name="trash" size={16} /></button>
                  )}
                </header>
                <p>{r.text}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {related.length > 0 && (
        <section className="section">
          <div className="section__head"><h2>You may also like</h2></div>
          <div className="grid">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
        </section>
      )}
    </div>
  );
}
