import { useEffect } from "react";
import { StoreProvider, useStore } from "./lib/StoreContext";
import { match, navigate, useRoute } from "./lib/router";
import { Backdrop, CartDrawer, CookieBanner, Footer, Header, Page, Toasts } from "./components/Layout";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Order from "./pages/Order";
import Wishlist from "./pages/Wishlist";
import Auth from "./pages/Auth";
import Account from "./pages/Account";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

function Protected({ path, query, admin, children }) {
  const { user } = useStore();
  const denied = !user || (admin && user.role !== "admin");
  useEffect(() => {
    if (!user) {
      const next = encodeURIComponent(path + (Object.keys(query).length ? `?${new URLSearchParams(query)}` : ""));
      navigate(`/login?next=${next}`, { replace: true });
    }
  }, [user, path, query]);
  if (!user) return null;
  if (denied) return <NotFound title="You do not have access to this page" />;
  return children;
}

function Router() {
  const { path, query } = useRoute();
  const { setCartOpen } = useStore();

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setCartOpen(false);
  }, [path, setCartOpen]);

  /* Standalone login / sign up page (no header or footer) */
  if (match("/login", path)) {
    document.title = "Log in | Raining Store";
    return (
      <>
        <Auth query={query} />
        <Toasts />
      </>
    );
  }

  let page = null;
  let title = "Raining Store";
  let m;
  if ((m = match("/", path))) { page = <Home />; }
  else if ((m = match("/shop", path))) { page = <Shop query={query} />; title = "Shop | Raining Store"; }
  else if ((m = match("/product/:id", path))) { page = <Product id={m.id} />; title = "Product | Raining Store"; }
  else if ((m = match("/cart", path))) { page = <Cart />; title = "Cart | Raining Store"; }
  else if ((m = match("/checkout", path))) { page = <Checkout />; title = "Checkout | Raining Store"; }
  else if ((m = match("/order/:id", path))) { page = <Order id={m.id} query={query} />; title = "Order | Raining Store"; }
  else if ((m = match("/wishlist", path))) { page = <Wishlist />; title = "Wishlist | Raining Store"; }
  else if ((m = match("/account/:tab?", path))) { page = <Protected path={path} query={query}><Account tab={m.tab} /></Protected>; title = "My account | Raining Store"; }
  else if ((m = match("/admin/:tab?", path))) { page = <Protected path={path} query={query} admin><Admin tab={m.tab} /></Protected>; title = "Admin | Raining Store"; }
  else page = <NotFound />;
  document.title = title;

  return (
    <>
      <Backdrop />
      <div className="shell">
        <Header path={path} />
        <Page routeKey={path}>{page}</Page>
        <Footer />
      </div>
      <CartDrawer />
      <Toasts />
      <CookieBanner />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Router />
    </StoreProvider>
  );
}
