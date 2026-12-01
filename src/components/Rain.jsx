import { useEffect, useRef } from "react";

/* Soft live rain on a canvas (paused when the user prefers reduced motion) */
export default function Rain({ density = 6, fixed = true, color = "186,230,253" }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext("2d");
    let w, h, drops, raf;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spawn = (any) => ({
      x: Math.random() * (w + 100) - 50,
      y: any ? Math.random() * h : -20,
      l: 8 + Math.random() * 14,
      v: 7 + Math.random() * 7,
      a: 0.05 + Math.random() * 0.16,
    });
    const init = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(200, Math.floor(w / density));
      drops = Array.from({ length: n }, () => spawn(true));
    };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      for (const d of drops) {
        ctx.strokeStyle = `rgba(${color},${d.a})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.l * 0.18, d.y + d.l);
        ctx.stroke();
        d.y += d.v;
        d.x -= d.v * 0.18;
        if (d.y > h) Object.assign(d, spawn(false));
      }
      raf = requestAnimationFrame(tick);
    };
    init();
    if (!reduce) tick();
    addEventListener("resize", init);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", init);
    };
  }, [density, color]);
  return <canvas ref={ref} className={fixed ? "rain rain--fixed" : "rain"} aria-hidden="true" />;
}
