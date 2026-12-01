import { useMemo, useState } from "react";
import { Link, navigate } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { CATEGORIES } from "../data/products";
import { Icon } from "../components/Icons";
import ProductCard from "../components/ProductCard";

const PER_PAGE = 12;
const SORTS = [
  ["featured", "Featured"],
  ["new", "Newest"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["rating", "Top rated"],
  ["name", "Name A-Z"],
];

export default function Shop({ query }) {
  const { products, ratingOf } = useStore();
  const [filters, setFilters] = useState(false);
  const cat = query.cat || "";
  const q = (query.q || "").trim().toLowerCase();
  const sort = query.sort || "featured";
  const min = query.min !== undefined && query.min !== "" ? Number(query.min) : null;
  const max = query.max !== undefined && query.max !== "" ? Number(query.max) : null;
  const rating = Number(query.rating || 0);
  const stock = query.stock === "1";
  const sale = query.sale === "1";
  const page = Math.max(1, Number(query.page || 1));

  const set = (patch) => {
    const next = { ...query, ...patch };
    if (!("page" in patch)) delete next.page;
    const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v !== "" && v !== null && v !== undefined && v !== false)).toString();
    navigate(`/shop${qs ? `?${qs}` : ""}`, { replace: true });
  };

  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c.name, products.filter((p) => p.category === c.name).length])), [products]);

  const list = useMemo(() => {
    let r = products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (q && !`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q)) return false;
      if (min !== null && p.price < min) return false;
      if (max !== null && p.price > max) return false;
      if (rating && ratingOf(p).avg < rating) return false;
      if (stock && p.stock <= 0) return false;
      if (sale && !(p.oldPrice && p.oldPrice > p.price)) return false;
      return true;
    });
    const by = {
      featured: (a, b) => Number(b.featured) - Number(a.featured) || b.reviews - a.reviews,
      new: (a, b) => b.createdAt - a.createdAt,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      rating: (a, b) => ratingOf(b).avg - ratingOf(a).avg,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return r.sort(by[sort] || by.featured);
  }, [products, cat, q, min, max, rating, stock, sale, sort, ratingOf]);

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const cur = Math.min(page, pages);
  const shown = list.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);
  const active = [cat, q, min !== null, max !== null, rating, stock, sale].filter(Boolean).length;

  const Panel = (
    <div className="filters">
      <div className="filters__group">
        <h4>Category</h4>
        <button className={`flink${!cat ? " on" : ""}`} onClick={() => set({ cat: "" })}>All products <small>{products.length}</small></button>
        {CATEGORIES.map((c) => (
          <button key={c.name} className={`flink${cat === c.name ? " on" : ""}`} onClick={() => set({ cat: c.name })}>
            {c.name} <small>{counts[c.name]}</small>
          </button>
        ))}
      </div>
      <div className="filters__group">
        <h4>Price</h4>
        <div className="range">
          <input type="number" min="0" placeholder="Min" aria-label="Minimum price" defaultValue={query.min || ""} key={`min${query.min}`}
            onBlur={(e) => set({ min: e.target.value })} onKeyDown={(e) => e.key === "Enter" && set({ min: e.target.value })} />
          <span>-</span>
          <input type="number" min="0" placeholder="Max" aria-label="Maximum price" defaultValue={query.max || ""} key={`max${query.max}`}
            onBlur={(e) => set({ max: e.target.value })} onKeyDown={(e) => e.key === "Enter" && set({ max: e.target.value })} />
        </div>
      </div>
      <div className="filters__group">
        <h4>Rating</h4>
        {[4, 3].map((r) => (
          <button key={r} className={`flink${rating === r ? " on" : ""}`} onClick={() => set({ rating: rating === r ? "" : r })}>{r}+ stars & up</button>
        ))}
      </div>
      <div className="filters__group">
        <label className="check"><input type="checkbox" checked={stock} onChange={(e) => set({ stock: e.target.checked ? "1" : "" })} /> In stock only</label>
        <label className="check"><input type="checkbox" checked={sale} onChange={(e) => set({ sale: e.target.checked ? "1" : "" })} /> On sale</label>
      </div>
      {active > 0 && <button className="btn btn--ghost btn--block" onClick={() => navigate("/shop", { replace: true })}>Clear all filters</button>}
    </div>
  );

  return (
    <div className="container shop">
      <div className="crumbs"><Link to="/">Home</Link><Icon name="right" size={14} /><span>{cat || "Shop"}</span></div>
      <div className="shop__head">
        <div>
          <h1>{q ? `Results for "${query.q}"` : cat || (sale ? "Deals" : "All products")}</h1>
          <p className="muted">{list.length} product{list.length === 1 ? "" : "s"}</p>
        </div>
        <div className="shop__tools">
          <button className="btn btn--ghost btn--sm shop__filterbtn" onClick={() => setFilters(true)}>
            <Icon name="filter" size={16} /> Filters{active > 0 && ` (${active})`}
          </button>
          <label className="select-wrap">
            <span className="sr">Sort by</span>
            <select value={sort} onChange={(e) => set({ sort: e.target.value })} aria-label="Sort products">
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="shop__body">
        <aside className="shop__side">{Panel}</aside>
        <div className="shop__main">
          {shown.length === 0 ? (
            <div className="empty empty--panel">
              <Icon name="search" size={44} />
              <p>No products match your filters</p>
              <button className="btn" onClick={() => navigate("/shop", { replace: true })}>Reset filters</button>
            </div>
          ) : (
            <div className="grid grid--shop">{shown.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          )}
          {pages > 1 && (
            <nav className="pager" aria-label="Pagination">
              <button className="btn btn--ghost btn--sm" disabled={cur === 1} onClick={() => set({ page: cur - 1 })}><Icon name="left" size={16} /> Prev</button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} className={`pager__n${n === cur ? " on" : ""}`} onClick={() => set({ page: n })} aria-current={n === cur ? "page" : undefined}>{n}</button>
              ))}
              <button className="btn btn--ghost btn--sm" disabled={cur === pages} onClick={() => set({ page: cur + 1 })}>Next <Icon name="right" size={16} /></button>
            </nav>
          )}
        </div>
      </div>

      <div className={`sheet${filters ? " open" : ""}`} aria-hidden={!filters}>
        <div className="sheet__bg" onClick={() => setFilters(false)} />
        <aside className="sheet__panel" role="dialog" aria-label="Filters">
          <div className="sheet__head"><h3>Filters</h3><button className="icon-btn" onClick={() => setFilters(false)} aria-label="Close filters"><Icon name="x" /></button></div>
          {Panel}
          <div className="sheet__foot"><button className="btn btn--block" onClick={() => setFilters(false)}>Show {list.length} results</button></div>
        </aside>
      </div>
    </div>
  );
}
