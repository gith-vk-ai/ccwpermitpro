/**
 * Decorative, softly waving US flag for the hero background.
 * Geometry is computed at build time (server component), so it ships as a
 * small inline SVG with no image request and no client JS.
 */

const W = 760; // 19:10 flag proportions
const H = 400;
const STRIPE = H / 13;
const CANTON_W = W * 0.4;
const CANTON_H = STRIPE * 7;
const SAMPLES = 24;

// Vertical offset of the cloth at x: waves grow toward the fly end.
function wave(x: number, y: number) {
  const t = x / W;
  const amp = 6 + 16 * t;
  return amp * Math.sin(t * Math.PI * 2.6 - 0.6 + y * 0.004);
}

const r = (n: number) => Math.round(n * 10) / 10;

function band(x0: number, x1: number, y0: number, y1: number) {
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const x = x0 + ((x1 - x0) * i) / SAMPLES;
    top.push(`${r(x)},${r(y0 + wave(x, y0))}`);
    bottom.unshift(`${r(x)},${r(y1 + wave(x, y1))}`);
  }
  return `M${top.join("L")}L${bottom.join("L")}Z`;
}

const redStripes = Array.from({ length: 7 }, (_, i) => band(0, W, i * 2 * STRIPE, (i * 2 + 1) * STRIPE)).join("");
const whiteField = band(0, W, 0, H);
const canton = band(0, CANTON_W, 0, CANTON_H);

const stars: [number, number][] = [];
for (let row = 0; row < 9; row++) {
  const cols = row % 2 === 0 ? 6 : 5;
  for (let c = 0; c < cols; c++) {
    const x = (CANTON_W / 12) * (row % 2 === 0 ? 1 + c * 2 : 2 + c * 2);
    const y = (CANTON_H / 10) * (row + 1);
    stars.push([r(x), r(y + wave(x, y))]);
  }
}

// Fold shading: light/dark bands that follow the wave crests.
const folds = [0, 0.12, 0.26, 0.4, 0.55, 0.68, 0.82, 1];

export function HeroFlag({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`-10 -30 ${W + 20} ${H + 60}`}
      aria-hidden="true"
      focusable="false"
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <path id="hf-star" d="M0-7.4 1.7-2.3h5.3L2.7.9l1.6 5.1L0 2.9-4.3 6l1.6-5.1-4.3-3.2h5.3z" />
        <linearGradient id="hf-folds" x1="0" x2="1" y1="0" y2="0">
          {folds.map((o, i) => (
            <stop key={o} offset={o} stopColor={i % 2 ? "#000" : "#fff"} stopOpacity={i % 2 ? 0.35 : 0.12} />
          ))}
        </linearGradient>
      </defs>
      <path d={whiteField} fill="#fff" />
      <path d={redStripes} fill="#bf0a30" />
      <path d={canton} fill="#002868" />
      <g fill="#fff">
        {stars.map(([x, y]) => (
          <use key={`${x}-${y}`} href="#hf-star" x={x} y={y} />
        ))}
      </g>
      <path d={whiteField} fill="url(#hf-folds)" />
    </svg>
  );
}

/** Faint scattered stars used as a texture on dark bands. */
export function StarField({ className = "" }: { className?: string }) {
  const pts = [
    [6, 18, 1], [14, 62, 0.7], [22, 34, 0.8], [31, 84, 0.6], [38, 12, 0.7],
    [47, 56, 0.9], [55, 26, 0.6], [62, 78, 0.8], [71, 40, 0.7], [79, 8, 0.9],
    [86, 66, 0.6], [93, 30, 0.8],
  ];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <path id="sf-star" d="M0-1.6.37-.5h1.15l-.93.68.35 1.1L0 .62l-.94.66.35-1.1-.93-.68H-.37z" />
      </defs>
      <g fill="#fff">
        {pts.map(([x, y, s]) => (
          <use key={`${x}-${y}`} href="#sf-star" transform={`translate(${x} ${y}) scale(${s})`} />
        ))}
      </g>
    </svg>
  );
}
