import { useEffect, useState } from "react";

/* Tiny hash router: #/shop?cat=Rainwear, #/product/p12, #/account/orders */
const parse = () => {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [path, qs = ""] = raw.split("?");
  return { path: path || "/", query: Object.fromEntries(new URLSearchParams(qs)) };
};

export function navigate(to, { replace = false } = {}) {
  if (replace) {
    const url = `${window.location.pathname}${window.location.search}#${to}`;
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = to;
  }
}

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

/* Match "/product/:id" against "/product/p1" -> { id: "p1" } or null */
export function match(pattern, path) {
  const a = pattern.split("/").filter(Boolean);
  const b = path.split("/").filter(Boolean);
  const optional = a.filter((s) => s.endsWith("?")).length;
  if (b.length > a.length || b.length < a.length - optional) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    const seg = a[i].replace("?", "");
    if (seg.startsWith(":")) {
      if (b[i] !== undefined) params[seg.slice(1)] = decodeURIComponent(b[i]);
    } else if (seg !== b[i]) return null;
  }
  return params;
}

export function Link({ to, children, className, onClick, ...rest }) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        onClick?.(e);
        window.scrollTo({ top: 0 });
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
