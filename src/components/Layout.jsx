import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Link, navigate } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { money } from "../lib/format";
import { CATEGORIES } from "../data/products";
import { FREE_SHIPPING_FROM } from "../lib/db";
import { Icon, Logo } from "./Icons";
import ProductArt from "./ProductArt";
import Rain from "./Rain";

export function Header({ path }) {
  const { cartCount, wish, user, isAdmin, setCartOpen, logout } = useStore();
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const [userMenu, setUserMenu] = useState(false);

  useEffect(() => { setMenu(false); setUserMenu(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menu]);

  const search = (e) => {
    e.preventDefault();
    navigate(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
    setMenu(false);
  };
  const links = [
    ["/", "Home"],
    ["/shop", "Shop"],
    ["/shop?sale=1", "Deals"],
    ["/shop?cat=Cozy%20Home", "Cozy Home"],
  ];

  return (
    <>
      <div className="topbar">
        <span><Icon name="truck" size={14} /> Free shipping over ${FREE_SHIPPING_FROM}</span>
        <span className="topbar__hide">Use code <b>RAIN10</b> for 10% off</span>
      </div>
      <header className="header">
        <div className="container header__in">
          <button className="icon-btn header__burger" onClick={() => setMenu(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <Link to="/" className="brand" aria-label="Raining Store home">
            <Logo />
            <span>Raining<b>Store</b></span>
          </Link>
          <nav className="nav" aria-label="Main">
            {links.map(([to, label]) => (
              <Link key={to} to={to} className={`nav__link${!to.includes("?") && to === path ? " on" : ""}`}>
                {label}
              </Link>
            ))}
          </nav>
          <form className="search" onSubmit={search} role="search">
            <Icon name="search" size={18} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search umbrellas, boots..." aria-label="Search products" />
          </form>
          <div className="header__actions">
            <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
              <Icon name="heart" />
              {wish.length > 0 && <i className="count">{wish.length}</i>}
            </Link>
            <button className="icon-btn" onClick={() => setCartOpen(true)} aria-label={`Cart, ${cartCount} items`}>
              <Icon name="bag" />
              {cartCount > 0 && <i className="count">{cartCount}</i>}
            </button>
            {user ? (
              <div className="usermenu">
                <button className="icon-btn avatar" onClick={() => setUserMenu(!userMenu)} aria-label="Account menu" aria-expanded={userMenu}>
                  {user.name[0]?.toUpperCase()}
                </button>
                {userMenu && (
                  <div className="usermenu__pop" onMouseLeave={() => setUserMenu(false)}>
                    <p><b>{user.name}</b><small>{user.email}</small></p>
                    <Link to="/account">My dashboard</Link>
                    <Link to="/account/orders">My orders</Link>
                    {isAdmin && <Link to="/admin">Admin panel</Link>}
                    <button onClick={() => { logout(); navigate("/"); }}>Log out</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn--sm header__login">Log in</Link>
                <Link to="/login" className="icon-btn header__loginicon" aria-label="Log in"><Icon name="user" /></Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div className={`sheet${menu ? " open" : ""}`} aria-hidden={!menu}>
        <div className="sheet__bg" onClick={() => setMenu(false)} />
        <aside className="sheet__panel" role="dialog" aria-label="Menu">
          <div className="sheet__head">
            <Link to="/" className="brand"><Logo size={26} /><span>Raining<b>Store</b></span></Link>
            <button className="icon-btn" onClick={() => setMenu(false)} aria-label="Close menu"><Icon name="x" /></button>
          </div>
          <form className="search search--full" onSubmit={search}>
            <Icon name="search" size={18} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search" />
          </form>
          <nav className="sheet__links">
            {links.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
            <h4>Categories</h4>
            {CATEGORIES.map((c) => (
              <Link key={c.name} to={`/shop?cat=${encodeURIComponent(c.name)}`}>{c.name}</Link>
            ))}
            <h4>Account</h4>
            {user ? (
              <>
                <Link to="/account">My dashboard</Link>
                {isAdmin && <Link to="/admin">Admin panel</Link>}
                <button onClick={() => { logout(); navigate("/"); }}>Log out</button>
              </>
            ) : (
              <Link to="/login">Log in / Sign up</Link>
            )}
          </nav>
        </aside>
      </div>
    </>
  );
}

export function CartDrawer() {
  const { cartOpen, setCartOpen, cart, cartSubtotal, setQty, removeLine } = useStore();
  const left = Math.max(0, FREE_SHIPPING_FROM - cartSubtotal);
  const pct = Math.min(100, (cartSubtotal / FREE_SHIPPING_FROM) * 100);
  useEffect(() => {
    const on = (e) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [setCartOpen]);
  return (
    <div className={`sheet sheet--right${cartOpen ? " open" : ""}`} aria-hidden={!cartOpen}>
      <div className="sheet__bg" onClick={() => setCartOpen(false)} />
      <aside className="sheet__panel" role="dialog" aria-label="Shopping cart">
        <div className="sheet__head">
          <h3>Your cart</h3>
          <button className="icon-btn" onClick={() => setCartOpen(false)} aria-label="Close cart"><Icon name="x" /></button>
        </div>
        {cart.length === 0 ? (
          <div className="empty">
            <Icon name="rain" size={44} />
            <p>Your cart is empty</p>
            <Link to="/shop" className="btn" onClick={() => setCartOpen(false)}>Start shopping</Link>
          </div>
        ) : (
          <>
            <div className="ship-meter">
              <p>{left > 0 ? <>Add <b>{money(left)}</b> more for free shipping</> : <>You unlocked <b>free shipping</b></>}</p>
              <div className="bar"><i style={{ width: `${pct}%` }} /></div>
            </div>
            <ul className="mini-list">
              {cart.map((l) => (
                <li key={l.key} className="mini">
                  <Link to={`/product/${l.pid}`} className="mini__img" onClick={() => setCartOpen(false)}>
                    <ProductArt icon={l.product.icon} hue={l.product.hue} color={l.product.colors.find((c) => c.name === l.color)?.hex || l.product.colors[0]?.hex} />
                  </Link>
                  <div className="mini__info">
                    <b>{l.product.name}</b>
                    <small>{[l.color, l.size].filter(Boolean).join(" / ")}</small>
                    <div className="qty">
                      <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease"><Icon name="minus" size={14} /></button>
                      <span>{l.qty}</span>
                      <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase" disabled={l.qty >= l.product.stock}><Icon name="plus" size={14} /></button>
                    </div>
                  </div>
                  <div className="mini__side">
                    <strong>{money(l.total)}</strong>
                    <button className="icon-btn icon-btn--sm" onClick={() => removeLine(l.key)} aria-label="Remove"><Icon name="trash" size={16} /></button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="sheet__foot">
              <div className="row"><span>Subtotal</span><strong>{money(cartSubtotal)}</strong></div>
              <small>Shipping and taxes are calculated at checkout.</small>
              <Link to="/cart" className="btn btn--ghost btn--block" onClick={() => setCartOpen(false)}>View cart</Link>
              <Link to="/checkout" className="btn btn--block" onClick={() => setCartOpen(false)}>Checkout</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function Footer() {
  const { toast } = useStore();
  const [mail, setMail] = useState("");
  const sub = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return toast("Enter a valid email address", "err");
    setMail("");
    toast("Thanks for subscribing!");
  };
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <Link to="/" className="brand"><Logo /><span>Raining<b>Store</b></span></Link>
          <p className="muted">Gear for wet days, cozy nights and everything in between.</p>
          <form className="news" onSubmit={sub}>
            <input type="email" value={mail} onChange={(e) => setMail(e.target.value)} placeholder="Your email" aria-label="Email for newsletter" />
            <button className="btn btn--sm" type="submit">Join</button>
          </form>
        </div>
        <div>
          <h4>Shop</h4>
          {CATEGORIES.map((c) => <Link key={c.name} to={`/shop?cat=${encodeURIComponent(c.name)}`}>{c.name}</Link>)}
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/account">Dashboard</Link>
          <Link to="/account/orders">Orders</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Cart</Link>
        </div>
        <div>
          <h4>Help</h4>
          <span>Free shipping over ${FREE_SHIPPING_FROM}</span>
          <span>30-day returns</span>
          <span>support@rainingstore.com</span>
        </div>
      </div>
      <div className="container footer__base">
        <span>© 2026 Raining Store. Demo shop: all data stays in your browser.</span>
      </div>
    </footer>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`}>
          <Icon name={t.type === "err" ? "x" : "check"} size={16} /> {t.message}
        </div>
      ))}
    </div>
  );
}

export function CookieBanner() {
  const { consent, acceptCookies } = useStore();
  if (consent) return null;
  return (
    <div className="cookie" role="dialog" aria-label="Cookie notice">
      <p>We use cookies for your login session and recently viewed items. Your cart and orders are kept in local storage on this device.</p>
      <button className="btn btn--sm" onClick={acceptCookies}>Got it</button>
    </div>
  );
}

/* Page wrapper: fade-in on route change + global rain */
export function Page({ routeKey, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    gsap.fromTo(ref.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", clearProps: "transform,opacity" });
  }, [routeKey]);
  return <main ref={ref} className="page" id="main">{children}</main>;
}

export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop__glow" />
      <Rain density={9} />
    </div>
  );
}
