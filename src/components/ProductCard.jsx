import { Link } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { money } from "../lib/format";
import { Icon, Stars } from "./Icons";
import ProductArt from "./ProductArt";

export default function ProductCard({ p }) {
  const { wish, toggleWish, addToCart, ratingOf } = useStore();
  const liked = wish.includes(p.id);
  const { avg, count } = ratingOf(p);
  const out = p.stock <= 0;
  const sale = p.oldPrice && p.oldPrice > p.price;
  const quick = () => {
    if (p.sizes.length) window.location.hash = `/product/${p.id}`;
    else addToCart(p.id, 1, { color: p.colors[0]?.name });
  };
  return (
    <article className="pcard">
      <Link to={`/product/${p.id}`} className="pcard__media" aria-label={p.name}>
        <ProductArt icon={p.icon} hue={p.hue} color={p.colors[0]?.hex} />
        {out ? (
          <span className="badge badge--out">Sold out</span>
        ) : sale ? (
          <span className="badge badge--sale">-{Math.round((1 - p.price / p.oldPrice) * 100)}%</span>
        ) : p.tag ? (
          <span className="badge">{p.tag}</span>
        ) : null}
      </Link>
      <button
        className={`pcard__heart${liked ? " on" : ""}`}
        onClick={() => toggleWish(p.id)}
        aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={liked}
      >
        <Icon name="heart" size={18} fill={liked ? "currentColor" : "none"} />
      </button>
      <div className="pcard__body">
        <span className="pcard__cat">{p.category}</span>
        <Link to={`/product/${p.id}`} className="pcard__name">{p.name}</Link>
        <div className="pcard__rate">
          <Stars value={avg} size={13} />
          <small>({count})</small>
        </div>
        <div className="pcard__foot">
          <div className="price">
            <strong>{money(p.price)}</strong>
            {sale && <s>{money(p.oldPrice)}</s>}
          </div>
          <button className="btn btn--sm" disabled={out} onClick={quick} aria-label={`Add ${p.name} to cart`}>
            <Icon name="plus" size={16} /> {p.sizes.length ? "Select" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
