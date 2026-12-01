/* Illustrated product art drawn with SVG: no image files needed. */
const ART = {
  umbrella: (c) => (
    <>
      <path d="M8 66C8 36 31 14 60 14s52 22 52 52c-8-8-17-8-26 0-8-8-17-8-26 0-9-8-18-8-26 0-9-8-18-8-26 0Z" fill={c} />
      <path d="M60 14c-12 14-17 32-17 52M60 14c12 14 17 32 17 52M60 14v52" stroke="#000" strokeOpacity=".22" strokeWidth="2" fill="none" />
      <path d="M60 66v32c0 7-5 12-12 12s-12-5-12-12" fill="none" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="10" r="3" fill="#e2e8f0" />
    </>
  ),
  jacket: (c) => (
    <>
      <path d="M42 22 28 30 10 62l16 8 8-14v46h52V56l8 14 16-8-18-32-14-8Z" fill={c} />
      <path d="M42 22c4 10 32 10 36 0-2-12-34-12-36 0Z" fill="#000" fillOpacity=".25" />
      <path d="M60 36v66" stroke="#e2e8f0" strokeWidth="2.5" strokeDasharray="3 3" />
      <rect x="38" y="76" width="16" height="18" rx="3" fill="#000" fillOpacity=".2" />
      <rect x="66" y="76" width="16" height="18" rx="3" fill="#000" fillOpacity=".2" />
    </>
  ),
  boots: (c) => (
    <>
      <path d="M40 10h30v46c0 8 8 10 20 14 12 4 18 10 18 22v10H30V30c0-12 2-20 10-20Z" fill={c} />
      <rect x="30" y="98" width="78" height="9" rx="4" fill="#0b1220" />
      <path d="M40 10h30v10H40Z" fill="#000" fillOpacity=".25" />
      <path d="M44 38h22M44 48h22" stroke="#fff" strokeOpacity=".25" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  cap: (c) => (
    <>
      <path d="M30 70c0-30 14-46 30-46s30 16 30 46Z" fill={c} />
      <ellipse cx="60" cy="72" rx="50" ry="13" fill={c} />
      <ellipse cx="60" cy="72" rx="50" ry="13" fill="#000" fillOpacity=".2" />
      <path d="M32 62c16 6 40 6 56 0" stroke="#e2e8f0" strokeWidth="4" fill="none" opacity=".8" />
    </>
  ),
  backpack: (c) => (
    <>
      <path d="M44 22c0-8 6-12 16-12s16 4 16 12" fill="none" stroke={c} strokeWidth="5" />
      <rect x="26" y="22" width="68" height="84" rx="22" fill={c} />
      <rect x="38" y="64" width="44" height="30" rx="8" fill="#000" fillOpacity=".22" />
      <path d="M38 76h44" stroke="#e2e8f0" strokeWidth="2.5" />
      <path d="M40 40h40" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  mug: (c) => (
    <>
      <path d="M30 40h50v38c0 14-10 24-25 24S30 92 30 78Z" fill={c} />
      <path d="M80 50h8c10 0 14 6 14 13s-4 13-14 13h-8" fill="none" stroke={c} strokeWidth="7" />
      <ellipse cx="55" cy="40" rx="25" ry="6" fill="#000" fillOpacity=".3" />
      <path d="M45 28c-6-6 6-8 0-16M62 28c-6-6 6-8 0-16" stroke="#e2e8f0" strokeOpacity=".7" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  lamp: (c) => (
    <>
      <circle cx="60" cy="52" r="42" fill="#fde68a" fillOpacity=".12" />
      <path d="M36 28h48l12 40H24Z" fill={c} />
      <path d="M36 28h48l-4 14H40Z" fill="#fff" fillOpacity=".25" />
      <rect x="57" y="68" width="6" height="30" fill="#cbd5e1" />
      <ellipse cx="60" cy="102" rx="22" ry="6" fill="#cbd5e1" />
    </>
  ),
  headphones: (c) => (
    <>
      <path d="M22 70V58c0-24 16-40 38-40s38 16 38 40v12" fill="none" stroke={c} strokeWidth="8" strokeLinecap="round" />
      <rect x="14" y="62" width="24" height="40" rx="10" fill={c} />
      <rect x="82" y="62" width="24" height="40" rx="10" fill={c} />
      <rect x="14" y="62" width="24" height="12" rx="6" fill="#fff" fillOpacity=".25" />
      <rect x="82" y="62" width="24" height="12" rx="6" fill="#fff" fillOpacity=".25" />
    </>
  ),
  speaker: (c) => (
    <>
      <rect x="20" y="30" width="80" height="66" rx="20" fill={c} />
      <circle cx="60" cy="68" r="20" fill="#000" fillOpacity=".3" />
      <circle cx="60" cy="68" r="9" fill="#fff" fillOpacity=".25" />
      <circle cx="60" cy="44" r="4" fill="#e2e8f0" />
      <path d="M96 20c8 6 12 12 12 22M104 12c12 8 18 20 18 32" stroke="#e2e8f0" strokeOpacity=".6" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  candle: (c) => (
    <>
      <rect x="30" y="52" width="60" height="52" rx="12" fill={c} />
      <rect x="30" y="52" width="60" height="12" rx="6" fill="#fff" fillOpacity=".3" />
      <path d="M60 52v-10" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 14c10 10 12 18 0 26-12-8-10-16 0-26Z" fill="#fbbf24" />
      <path d="M60 26c4 4 4 8 0 11-4-3-4-7 0-11Z" fill="#fff7ed" />
      <circle cx="60" cy="30" r="26" fill="#fbbf24" fillOpacity=".12" />
    </>
  ),
  blanket: (c) => (
    <>
      <rect x="14" y="72" width="92" height="26" rx="8" fill={c} />
      <rect x="20" y="48" width="80" height="26" rx="8" fill={c} />
      <rect x="20" y="48" width="80" height="26" rx="8" fill="#fff" fillOpacity=".18" />
      <rect x="26" y="24" width="68" height="26" rx="8" fill={c} />
      <rect x="26" y="24" width="68" height="26" rx="8" fill="#000" fillOpacity=".15" />
      <path d="M22 85h76M30 61h60M34 37h52" stroke="#fff" strokeOpacity=".4" strokeWidth="2" strokeDasharray="4 4" />
    </>
  ),
  bottle: (c) => (
    <>
      <rect x="46" y="8" width="28" height="14" rx="5" fill="#cbd5e1" />
      <path d="M48 22h24v10c10 6 14 12 14 22v44c0 8-6 14-14 14H48c-8 0-14-6-14-14V54c0-10 4-16 14-22Z" fill={c} />
      <rect x="40" y="62" width="40" height="22" rx="4" fill="#fff" fillOpacity=".22" />
      <path d="M48 24v12" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  scarf: (c) => (
    <>
      <path d="M26 22c0-8 8-12 34-12s34 4 34 12v20c0 10-8 14-34 14S26 52 26 42Z" fill={c} />
      <path d="M70 52h22v54H70Z" fill={c} />
      <path d="M70 52h22v54H70Z" fill="#000" fillOpacity=".18" />
      <path d="M74 106v8M80 106v8M86 106v8M90 106v8" stroke={c} strokeWidth="3" strokeLinecap="round" />
      <path d="M34 28h52M34 36h52" stroke="#fff" strokeOpacity=".3" strokeWidth="2.5" />
    </>
  ),
  watch: (c) => (
    <>
      <rect x="44" y="6" width="32" height="30" rx="6" fill={c} fillOpacity=".7" />
      <rect x="44" y="84" width="32" height="30" rx="6" fill={c} fillOpacity=".7" />
      <circle cx="60" cy="60" r="32" fill="#0b1220" stroke={c} strokeWidth="6" />
      <circle cx="60" cy="60" r="24" fill="#111c33" />
      <path d="M60 60V42M60 60l12 8" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="60" r="3" fill="#38bdf8" />
    </>
  ),
};

export const ICON_KEYS = Object.keys(ART);

const DROPS = [
  [12, 18], [30, 8], [52, 22], [78, 10], [98, 24], [20, 52], [90, 56], [108, 40], [8, 90], [104, 100],
];

export default function ProductArt({ icon = "umbrella", color = "#38bdf8", hue = 200, className = "" }) {
  const draw = ART[icon] || ART.umbrella;
  const id = `g${hue}`;
  return (
    <svg viewBox="0 0 120 120" className={`art ${className}`} role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id={id} cx="50%" cy="35%" r="80%">
          <stop offset="0" stopColor={`hsl(${hue} 55% 30%)`} />
          <stop offset="1" stopColor={`hsl(${hue} 45% 9%)`} />
        </radialGradient>
      </defs>
      <rect width="120" height="120" fill={`url(#${id})`} />
      {DROPS.map(([x, y], i) => (
        <path key={i} d={`M${x} ${y}l-2 7`} stroke="#bae6fd" strokeOpacity=".25" strokeWidth="1.2" strokeLinecap="round" />
      ))}
      <g transform="translate(8 6) scale(.87)">{draw(color)}</g>
    </svg>
  );
}
