import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Link } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { CATEGORIES } from "../data/products";
import { Icon } from "../components/Icons";
import ProductArt from "../components/ProductArt";
import ProductCard from "../components/ProductCard";

const PERKS = [
  ["truck", "Free shipping", "On every order over $75"],
  ["refresh", "30-day returns", "Changed your mind? No problem"],
  ["shield", "Secure checkout", "Your data stays on your device"],
  ["rain", "Rain tested", "Every item is tested in a storm"],
];

export default function Home() {
  const { products, recent, productMap } = useStore();
  const hero = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero__copy > *", { y: 28, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" });
      gsap.from(".hero__card", { y: 50, opacity: 0, scale: 0.9, duration: 1, stagger: 0.15, delay: 0.2, ease: "back.out(1.4)" });
      gsap.to(".hero__card", { y: "+=12", duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut", stagger: 0.4 });
    }, hero);
    return () => ctx.revert();
  }, []);

  const featured = products.filter((p) => p.featured).slice(0, 8);
  const deals = products.filter((p) => p.oldPrice && p.oldPrice > p.price).slice(0, 8);
  const best = products.filter((p) => p.tag === "Best seller").slice(0, 4);
  const fresh = [...products].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  const seen = recent.map((id) => productMap[id]).filter(Boolean).slice(0, 4);
  const heroItems = [products[0], products[8], products[28]].filter(Boolean);

  return (
    <>
      <section className="hero" ref={hero}>
        <div className="container hero__in">
          <div className="hero__copy">
            <span className="eyebrow"><Icon name="rain" size={16} /> Autumn collection 2026</span>
            <h1>Love the rain.<br /><span className="grad">Stay dry, stay cozy.</span></h1>
            <p>Raincoats, boots, bags and cozy home pieces designed for wet days. Free shipping over $75 and easy 30-day returns.</p>
            <div className="hero__cta">
              <Link to="/shop" className="btn btn--lg">Shop the collection <Icon name="arrow" size={18} /></Link>
              <Link to="/shop?sale=1" className="btn btn--ghost btn--lg">See deals</Link>
            </div>
            <ul className="hero__stats">
              <li><b>40+</b><span>products</span></li>
              <li><b>4.7</b><span>avg rating</span></li>
              <li><b>24h</b><span>dispatch</span></li>
            </ul>
          </div>
          <div className="hero__art" aria-hidden="true">
            {heroItems.map((p, i) => (
              <Link key={p.id} to={`/product/${p.id}`} className={`hero__card hero__card--${i}`} tabIndex={-1}>
                <ProductArt icon={p.icon} hue={p.hue} color={p.colors[0]?.hex} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container perks">
        {PERKS.map(([ic, t, d]) => (
          <div key={t} className="perk">
            <Icon name={ic} size={24} />
            <div><b>{t}</b><span>{d}</span></div>
          </div>
        ))}
      </section>

      <section className="container section">
        <div className="section__head"><h2>Shop by category</h2><Link to="/shop" className="more">All products <Icon name="right" size={16} /></Link></div>
        <div className="cats">
          {CATEGORIES.map((c, i) => (
            <Link key={c.name} to={`/shop?cat=${encodeURIComponent(c.name)}`} className="cat">
              <div className="cat__art"><ProductArt icon={c.icon} hue={[200, 150, 230, 30, 260, 180][i]} color="#38bdf8" /></div>
              <b>{c.name}</b>
              <span>{c.blurb}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section__head"><h2>Featured picks</h2><Link to="/shop" className="more">View all <Icon name="right" size={16} /></Link></div>
        <div className="grid">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="container section">
        <div className="promo">
          <div>
            <span className="eyebrow">Limited time</span>
            <h2>Get 20% off orders over $120</h2>
            <p>Use code <b className="code">STORM20</b> at checkout. Or take <b className="code">RAIN10</b> for 10% off anything.</p>
          </div>
          <Link to="/shop?sale=1" className="btn btn--lg">Shop deals</Link>
        </div>
      </section>

      <section className="container section">
        <div className="section__head"><h2>On sale now</h2><Link to="/shop?sale=1" className="more">All deals <Icon name="right" size={16} /></Link></div>
        <div className="hscroll">{deals.map((p) => <div className="hscroll__item" key={p.id}><ProductCard p={p} /></div>)}</div>
      </section>

      <section className="container section">
        <div className="section__head"><h2>Customer favorites</h2></div>
        <div className="grid">{best.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="container section">
        <div className="section__head"><h2>New arrivals</h2></div>
        <div className="grid">{fresh.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      {seen.length > 0 && (
        <section className="container section">
          <div className="section__head"><h2>Recently viewed</h2></div>
          <div className="grid">{seen.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}
    </>
  );
}
