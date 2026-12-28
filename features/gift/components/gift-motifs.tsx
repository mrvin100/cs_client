import type { ReactElement } from 'react';

/*
 * African motifs of the gift cards, drawn as plain line art in a 100 × 100
 * box so the same drawing serves the card, the page and the share image:
 * cowrie, Grassfields spider, leopard, lion (Cameroon, anniversary), Nimba
 * mask and djembe (Guinea), and the patterns of Ndop cloth, Guinean indigo
 * (lepi) and bogolan.
 */

export const GIFT_MOTIFS = ['cowrie', 'spider', 'leopard', 'lion', 'nimba', 'djembe', 'star'] as const;
export type GiftMotif = (typeof GIFT_MOTIFS)[number];

export const GIFT_PATTERNS = ['ndop', 'lepi', 'bogolan'] as const;
export type GiftPattern = (typeof GIFT_PATTERNS)[number];

const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${100 - Number(x)} ${y}`);

function Cowrie() {
  const teeth = [30, 38, 46, 54, 62, 70];
  return (
    <>
      <path d="M50 6 C72 6 82 30 82 54 C82 78 68 94 50 94 C32 94 18 78 18 54 C18 30 28 6 50 6 Z" />
      <path d="M50 14 C46 34 45 64 50 86" />
      {teeth.map((y) => (
        <path d={`M${41 + (y - 30) / 12} ${y} L${47 + (y - 30) / 14} ${y + 1} M${53 - (y - 30) / 40} ${y + 1} L${59 - (y - 30) / 30} ${y}`} key={y} />
      ))}
    </>
  );
}

const SPIDER_LEGS = ['M42 46 L28 34 L22 18', 'M41 50 L24 46 L10 40', 'M41 57 L24 62 L13 74', 'M44 63 L32 76 L28 90'];

/** The spider of the Grassfields, sign of wisdom, inside a lozenge. */
function Spider() {
  return (
    <>
      <path d="M50 3 L97 50 L50 97 L3 50 Z" strokeDasharray="3 4" />
      <circle cx="50" cy="42" r="8" />
      <ellipse cx="50" cy="61" rx="12" ry="15" />
      {SPIDER_LEGS.map((d) => (
        <path d={`${d} ${mirror(d)}`} key={d} />
      ))}
      <path d="M50 52 L50 70 M44 61 L56 61" />
    </>
  );
}

/** Leopard head, emblem of chiefs in the Grassfields. */
function Leopard() {
  const spots = [
    [30, 64],
    [70, 64],
    [50, 36],
    [26, 50],
    [74, 50],
    [38, 74],
    [62, 74],
  ];
  return (
    <>
      <path d="M20 32 L31 14 L42 27 L58 27 L69 14 L80 32 L83 58 L66 82 L50 90 L34 82 L17 58 Z" />
      <path d="M29 45 L42 41 L39 49 Z M71 45 L58 41 L61 49 Z" />
      <path d="M44 60 L56 60 L50 67 Z M50 67 L50 73 M41 75 Q50 81 59 75" />
      {spots.map(([x, y]) => (
        <circle cx={x} cy={y} fill="currentColor" key={`${x}-${y}`} r="1.8" stroke="none" />
      ))}
    </>
  );
}

const MANE = Array.from({ length: 32 }, (_, i) => {
  const angle = (i / 32) * Math.PI * 2;
  const r = i % 2 ? 36 : 47;
  return `${(50 + Math.cos(angle) * r).toFixed(1)} ${(50 + Math.sin(angle) * r).toFixed(1)}`;
});

function Lion() {
  return (
    <>
      <path d={`M${MANE.join(' L')} Z`} />
      <circle cx="50" cy="52" r="25" />
      <circle cx="41" cy="47" fill="currentColor" r="2.4" stroke="none" />
      <circle cx="59" cy="47" fill="currentColor" r="2.4" stroke="none" />
      <path d="M45 57 L55 57 L50 63 Z M50 63 L50 67 M42 69 Q50 74 58 69" />
      <path d="M31 33 Q34 27 39 30 M69 33 Q66 27 61 30" />
    </>
  );
}

/** Nimba (D'mba), the Baga shoulder mask that stands for Guinea, seen from the front. */
function Nimba() {
  return (
    <>
      <path d="M50 5 C66 5 74 17 72 33 C70 44 62 50 50 52 C38 50 30 44 28 33 C26 17 34 5 50 5 Z" />
      <path d="M50 5 L50 29 M46 10 L50 13 L54 10 M46 17 L50 20 L54 17" />
      <path d="M50 29 L45 42 L55 42 Z" />
      <path d="M36 30 L44 29 M64 30 L56 29 M34 38 L38 35 L42 38 M66 38 L62 35 L58 38" />
      <path d="M44 52 L44 59 M56 52 L56 59" />
      <path d="M21 63 Q50 54 79 63 L75 73 Q50 66 25 73 Z" />
      <path d="M38 70 C35 80 39 87 42 87 M62 70 C65 80 61 87 58 87" />
      <path d="M30 73 L30 96 M42 76 L42 96 M58 76 L58 96 M70 73 L70 96" />
    </>
  );
}

/** The djembe of the Mandinka of Upper Guinea. */
function Djembe() {
  return (
    <>
      <ellipse cx="50" cy="15" rx="23" ry="5" />
      <path d="M27 15 C27 40 42 47 44 56 L40 90 M73 15 C73 40 58 47 56 56 L60 90" />
      <path d="M30 20 L38 48 L46 21 L54 48 L62 21 L70 42" />
      <path d="M44 56 L56 56" />
      <ellipse cx="50" cy="90" rx="10" ry="3" />
    </>
  );
}

const STAR = Array.from({ length: 10 }, (_, i) => {
  const angle = -Math.PI / 2 + (i * Math.PI) / 5;
  const r = i % 2 ? 19 : 46;
  return `${(50 + Math.cos(angle) * r).toFixed(1)} ${(52 + Math.sin(angle) * r).toFixed(1)}`;
});

function Star() {
  return <path d={`M${STAR.join(' L')} Z`} />;
}

const DRAWINGS: Record<GiftMotif, () => ReactElement> = {
  cowrie: Cowrie,
  spider: Spider,
  leopard: Leopard,
  lion: Lion,
  nimba: Nimba,
  djembe: Djembe,
  star: Star,
};

interface MotifProps {
  name: GiftMotif;
  /** Top left corner and size, in the units of the enclosing SVG. */
  x?: number;
  y?: number;
  size?: number;
  color: string;
  opacity?: number;
  rotate?: number;
}

/** A motif as an SVG group, to place inside another drawing. */
export function MotifGroup({ name, x = 0, y = 0, size = 100, color, opacity = 1, rotate = 0 }: Readonly<MotifProps>) {
  const Drawing = DRAWINGS[name];
  const scale = size / 100;
  return (
    <g
      color={color}
      fill="none"
      opacity={opacity}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2.2}
      transform={`translate(${x} ${y}) rotate(${rotate} ${size / 2} ${size / 2}) scale(${scale})`}
    >
      <Drawing />
    </g>
  );
}

/** A motif as a standalone image. */
export function MotifSvg({ name, color, className }: Readonly<{ name: GiftMotif; color: string; className?: string }>) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <MotifGroup color={color} name={name} />
    </svg>
  );
}

/** One tile of a textile pattern, drawn in a `size` × `size` square. */
export function PatternTile({ name, color }: Readonly<{ name: GiftPattern; color: string }>) {
  const common = { fill: 'none', stroke: color, strokeLinecap: 'round' as const, strokeWidth: 1 };
  if (name === 'ndop') {
    // Ndop: a grid of indigo squares with moons and lozenges in reserve.
    return (
      <g {...common}>
        <rect height="40" width="40" x="0" y="0" />
        <circle cx="20" cy="20" r="7" />
        <circle cx="20" cy="20" r="3" />
        <path d="M0 0 L5 5 M40 0 L35 5 M0 40 L5 35 M40 40 L35 35" />
        <path d="M20 0 L23 3 L20 6 L17 3 Z M20 34 L23 37 L20 40 L17 37 Z" />
      </g>
    );
  }
  if (name === 'lepi') {
    // Lepi, the indigo of Fouta Djallon: tied rings and dots.
    return (
      <g {...common}>
        <circle cx="20" cy="20" r="9" strokeDasharray="2 3" />
        <circle cx="20" cy="20" fill={color} r="1.6" stroke="none" />
        <circle cx="0" cy="0" fill={color} r="1.2" stroke="none" />
        <circle cx="40" cy="40" fill={color} r="1.2" stroke="none" />
      </g>
    );
  }
  // Bogolan: zigzags, dots and crosses.
  return (
    <g {...common}>
      <path d="M0 8 L5 3 L10 8 L15 3 L20 8 L25 3 L30 8 L35 3 L40 8" />
      <path d="M10 22 L16 22 M13 19 L13 25 M30 22 L36 22 M33 19 L33 25" />
      {[4, 12, 20, 28, 36].map((x) => (
        <circle cx={x} cy="34" fill={color} key={x} r="1.1" stroke="none" />
      ))}
    </g>
  );
}

export const PATTERN_TILE_SIZE = 40;
