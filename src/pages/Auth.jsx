import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Link, navigate } from "../lib/router";
import { useStore } from "../lib/StoreContext";
import { DEMO_ADMIN, DEMO_USER } from "../lib/db";
import { RX } from "../components/Field";
import { Logo, Icon } from "../components/Icons";
import Rain from "../components/Rain";

/* ---------- Regex validation (same rules as the original login template) ---------- */
const check = (f, v, all, mode) => {
  if (!v) return "This field is required";
  if (f === "name" && !RX.fullName.test(v.trim())) return "Name must be 3 to 30 letters";
  if (f === "email" && !RX.email.test(v)) return "Enter a valid email address";
  if (f === "password" && mode === "register" && !RX.password.test(v))
    return "At least 8 characters with an uppercase letter, a lowercase letter and a number";
  if (f === "confirm" && v !== all.password) return "Passwords do not match";
  return "";
};

const META = {
  name: ["Full name", "text", "name"],
  email: ["Email", "email", "email"],
  password: ["Password", "password", "current-password"],
  confirm: ["Confirm password", "password", "new-password"],
};
const FIELDS = { login: ["email", "password"], register: ["name", "email", "password", "confirm"] };

export default function Auth({ query }) {
  const { login, register, user } = useStore();
  const [mode, setMode] = useState(query.mode === "register" ? "register" : "login");
  const [vals, setVals] = useState({ name: "", email: "", password: "", confirm: "" });
  const [touched, setTouched] = useState({});
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const root = useRef(null);
  const card = useRef(null);
  const wave = useRef(null);
  const path = useRef(null);
  const busy = useRef(false);

  const fields = FIELDS[mode];
  const errors = Object.fromEntries(fields.map((f) => [f, check(f, vals[f], vals, mode)]));

  /* City skyline: random buildings with lit windows */
  const city = useMemo(() => {
    const out = [];
    let x = -20;
    while (x < 1620) {
      const w = 60 + Math.random() * 90;
      const h = 90 + Math.random() * 300;
      const wins = [];
      for (let wy = 600 - h + 16; wy < 585; wy += 22)
        for (let wx = x + 10; wx < x + w - 12; wx += 18)
          if (Math.random() > 0.55) wins.push([wx, wy, Math.random() > 0.8]);
      out.push({ x, w, h, wins, c: ["#0b1220", "#0d1628", "#0a101d"][Math.floor(Math.random() * 3)] });
      x += w + 4 + Math.random() * 14;
    }
    return out;
  }, []);

  /* Already logged in -> go to dashboard */
  useEffect(() => {
    if (user) navigate(user.role === "admin" ? "/admin" : "/account", { replace: true });
  }, [user]);

  /* Intro + corner tilt (desktop only) */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".skyline", { yPercent: 10, opacity: 0, duration: 1.6, ease: "power3.out" });
      gsap.from(".cloud", { x: -60, opacity: 0, duration: 2.4, stagger: 0.3, ease: "power2.out" });
      gsap.from(card.current, { y: 40, opacity: 0, scale: 0.95, duration: 1.1, delay: 0.3, ease: "power3.out" });
    }, root);
    const el = card.current;
    const desktop = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
    const move = (e) => {
      if (!desktop.matches) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, { rotateY: px * 14, rotateX: -py * 14, z: -20, duration: 0.5, ease: "power2.out", overwrite: "auto" });
    };
    const leave = () => gsap.to(el, { rotateX: 0, rotateY: 0, z: 0, duration: 0.8, ease: "elastic.out(1,0.6)", overwrite: "auto" });
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    return () => {
      ctx.revert();
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    };
  }, []);

  useEffect(() => {
    gsap.fromTo(".afield, .asubmit, .aextra", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, delay: 0.25, ease: "power2.out" });
  }, [mode]);

  /* Wavy switch between Log in / Sign up */
  const switchMode = (next) => {
    if (next === mode || busy.current) return;
    busy.current = true;
    const st = { front: -30 };
    const draw = (dir) => {
      const p = [];
      for (let y = 0; y <= 100; y += 4)
        p.push(`${(st.front + Math.sin(y * 0.13 + st.front * 0.15) * 9).toFixed(1)} ${y}`);
      const edge = dir === "in" ? -10 : 110;
      path.current.setAttribute("d", `M${edge} 0 L${p.join(" L")} L${edge} 100Z`);
    };
    gsap.set(wave.current, { display: "block" });
    draw("in");
    gsap.to(st, {
      front: 130, duration: 0.7, ease: "power2.in", onUpdate: () => draw("in"),
      onComplete: () => {
        setMode(next);
        setTouched({});
        setMsg({ type: "", text: "" });
        st.front = -30;
        draw("out");
        gsap.to(st, {
          front: 130, duration: 0.8, ease: "power2.out", onUpdate: () => draw("out"),
          onComplete: () => { gsap.set(wave.current, { display: "none" }); busy.current = false; },
        });
      },
    });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setTouched(Object.fromEntries(fields.map((f) => [f, true])));
    if (fields.some((f) => errors[f])) {
      gsap.fromTo(".aform", { x: -8 }, { x: 0, duration: 0.6, ease: "elastic.out(1,0.3)" });
      return;
    }
    const r = mode === "login"
      ? login({ email: vals.email, password: vals.password, remember })
      : register({ name: vals.name, email: vals.email, password: vals.password });
    if (!r.ok) {
      setMsg({ type: "err", text: r.error });
      gsap.fromTo(".aform", { x: -8 }, { x: 0, duration: 0.6, ease: "elastic.out(1,0.3)" });
      return;
    }
    setMsg({ type: "ok", text: mode === "login" ? "Logged in successfully" : "Account created" });
    gsap.fromTo(".amsg", { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" });
    const next = query.next ? decodeURIComponent(query.next) : r.user.role === "admin" ? "/admin" : "/account";
    setTimeout(() => navigate(next), 600);
  };

  const fill = (d) => {
    setVals((v) => ({ ...v, email: d.email, password: d.password }));
    setTouched({});
    setMsg({ type: "", text: "" });
  };

  return (
    <main className="auth" ref={root}>
      <div className="auth__sky" aria-hidden="true" />
      <div className="cloud cloud--a" aria-hidden="true" />
      <div className="cloud cloud--b" aria-hidden="true" />

      <svg className="skyline" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {city.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={600 - b.h} width={b.w} height={b.h} fill={b.c} />
            {b.wins.map(([wx, wy, warm], j) => (
              <rect key={j} x={wx} y={wy} width="8" height="11" rx="1" fill={warm ? "#fbbf24" : "#38bdf8"} opacity={warm ? 0.55 : 0.18} />
            ))}
          </g>
        ))}
      </svg>
      <div className="auth__mist" aria-hidden="true" />
      <Rain fixed={false} density={6} />

      <header className="auth__top">
        <Link to="/" className="brand"><Logo /><span>Raining<b>Store</b></span></Link>
        <Link to="/shop" className="auth__back"><Icon name="left" size={16} /> Back to store</Link>
      </header>

      <section className="auth__stage">
        <div className="acard" ref={card}>
          <div className="atabs" data-mode={mode} role="tablist">
            <span className="atabs__pill" />
            <button role="tab" aria-selected={mode === "login"} onClick={() => switchMode("login")}>Log in</button>
            <button role="tab" aria-selected={mode === "register"} onClick={() => switchMode("register")}>Sign up</button>
          </div>

          <form className="aform" onSubmit={onSubmit} noValidate>
            {fields.map((f) => {
              const [label, type, auto] = META[f];
              const err = touched[f] && errors[f];
              const isPass = f === "password" || f === "confirm";
              return (
                <label className={`afield${err ? " afield--err" : ""}`} key={`${mode}-${f}`}>
                  <input
                    type={isPass && show ? "text" : type}
                    placeholder=" "
                    dir="ltr"
                    autoComplete={f === "password" && mode === "register" ? "new-password" : auto}
                    value={vals[f]}
                    onChange={(e) => setVals({ ...vals, [f]: e.target.value })}
                    onBlur={() => setTouched({ ...touched, [f]: true })}
                    aria-invalid={!!err}
                  />
                  <span>{label}</span>
                  {isPass && f === "password" && (
                    <button type="button" className="afield__eye" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
                      <Icon name="eye" size={18} />
                    </button>
                  )}
                  {err && <small role="alert">{errors[f]}</small>}
                </label>
              );
            })}

            {mode === "login" && (
              <label className="acheck aextra">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Keep me signed in for 30 days
              </label>
            )}

            <button className="asubmit" type="submit">{mode === "login" ? "Log in" : "Create account"}</button>
            {msg.text && <p className={`amsg amsg--${msg.type}`} role="status">{msg.text}</p>}

            {mode === "login" && (
              <div className="demo aextra">
                <small>Demo accounts</small>
                <div>
                  <button type="button" onClick={() => fill(DEMO_USER)}>Customer</button>
                  <button type="button" onClick={() => fill(DEMO_ADMIN)}>Admin</button>
                </div>
              </div>
            )}
          </form>

          <svg className="awave" ref={wave} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="wg" x1="0" x2="1">
                <stop offset="0" stopColor="#0284c7" />
                <stop offset="1" stopColor="#0d9488" />
              </linearGradient>
            </defs>
            <path ref={path} fill="url(#wg)" />
          </svg>
        </div>
      </section>
    </main>
  );
}
