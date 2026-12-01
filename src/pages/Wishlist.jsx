import { Link } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { Icon } from "../components/Icons";
import ProductCard from "../components/ProductCard";

export default function Wishlist() {
  const { wish, productMap, addToCart } = useStore();
  const items = wish.map((id) => productMap[id]).filter(Boolean);
  const addAll = () => items.filter((p) => !p.sizes.length && p.stock > 0).forEach((p) => addToCart(p.id, 1, { color: p.colors[0]?.name }));
  return (
    <div className="container section">
      <div className="section__head">
        <h1>Wishlist</h1>
        {items.length > 0 && <button className="btn btn--ghost btn--sm" onClick={addAll}>Add all to cart</button>}
      </div>
      {items.length === 0 ? (
        <div className="empty empty--panel">
          <Icon name="heart" size={44} />
          <p>Nothing saved yet. Tap the heart on any product.</p>
          <Link to="/shop" className="btn">Browse products</Link>
        </div>
      ) : (
        <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      )}
    </div>
  );
}
