import type { GiftTheme } from '../constants';
import { GIFT_PALETTES } from '../themes';

interface GiftDecorProps {
  theme: GiftTheme;
  className?: string;
}

/** Ornaments of an edition, drawn in a 340 × 220 box and stretched over their container. */
export function GiftDecor({ theme, className }: Readonly<GiftDecorProps>) {
  const { accent, ornament } = GIFT_PALETTES[theme];
  return (
    <svg
      aria-hidden="true"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 340 220"
      xmlns="http://www.w3.org/2000/svg"
    >
      {theme === 'christmas' && <Christmas accent={accent} ornament={ornament} />}
      {theme === 'new_year' && <NewYear accent={accent} ornament={ornament} />}
      {theme === 'anniversary' && <Anniversary accent={accent} ornament={ornament} />}
      {theme === 'guinea' && <Tricolour colours={['#CE1126', '#FCD116', '#009460']} />}
      {theme === 'cameroon' && <Tricolour colours={['#007A5E', '#CE1126', '#FCD116']} star="#FCD116" />}
      {theme === 'partner' && <Partner accent={accent} ornament={ornament} />}
      {theme === 'classic' && <Classic accent={accent} ornament={ornament} />}
    </svg>
  );
}

interface Colours {
  accent: string;
  ornament: string;
}

function Snowflake({ x, y, size, color, opacity }: { x: number; y: number; size: number; color: string; opacity: number }) {
  const arms = [0, 60, 120];
  return (
    <g opacity={opacity} stroke={color} strokeLinecap="round" strokeWidth={size / 9} transform={`translate(${x} ${y})`}>
      {arms.map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <line x1={-size} x2={size} y1={0} y2={0} />
          <line x1={size * 0.55} x2={size * 0.8} y1={0} y2={-size * 0.25} />
          <line x1={size * 0.55} x2={size * 0.8} y1={0} y2={size * 0.25} />
          <line x1={-size * 0.55} x2={-size * 0.8} y1={0} y2={-size * 0.25} />
          <line x1={-size * 0.55} x2={-size * 0.8} y1={0} y2={size * 0.25} />
        </g>
      ))}
    </g>
  );
}

function Christmas({ accent, ornament }: Colours) {
  const flakes = [
    [292, 88, 13, 0.55],
    [324, 62, 6, 0.4],
    [244, 66, 6, 0.35],
    [196, 28, 7, 0.3],
    [250, 160, 5, 0.3],
    [212, 176, 7, 0.25],
  ] as const;
  return (
    <>
      {flakes.map(([x, y, size, opacity]) => (
        <Snowflake color={accent} key={`${x}-${y}`} opacity={opacity} size={size} x={x} y={y} />
      ))}
      {/* Holly sprig on the right edge, clear of the badge and the number. */}
      <g transform="translate(300 142) rotate(-20)">
        <path d="M0 0 C -14 -6 -24 -2 -30 8 C -20 6 -14 12 -12 20 C -6 10 0 8 0 0 Z" fill={accent} opacity="0.55" />
        <path d="M0 0 C 14 -6 24 -2 30 8 C 20 6 14 12 12 20 C 6 10 0 8 0 0 Z" fill={accent} opacity="0.4" />
        <circle cx="-3" cy="-4" fill={ornament} r="4" />
        <circle cx="5" cy="-6" fill={ornament} r="3.5" />
        <circle cx="1" cy="2" fill={ornament} r="3.5" />
      </g>
    </>
  );
}

function Burst({ x, y, r, color, opacity }: { x: number; y: number; r: number; color: string; opacity: number }) {
  const rays = Array.from({ length: 16 }, (_, i) => (i * 360) / 16);
  return (
    <g opacity={opacity} stroke={color} strokeLinecap="round" strokeWidth="1.2" transform={`translate(${x} ${y})`}>
      {rays.map((angle, i) => (
        <line key={angle} transform={`rotate(${angle})`} x1={r * 0.35} x2={i % 2 ? r * 0.75 : r} y1="0" y2="0" />
      ))}
      <circle fill={color} r={r * 0.08} stroke="none" />
    </g>
  );
}

function NewYear({ accent, ornament }: Colours) {
  const stars = [
    [40, 30],
    [210, 18],
    [325, 120],
    [180, 200],
    [20, 120],
    [250, 110],
  ] as const;
  return (
    <>
      <Burst color={accent} opacity={0.7} r={42} x={290} y={108} />
      <Burst color={ornament} opacity={0.45} r={22} x={226} y={70} />
      <Burst color={accent} opacity={0.35} r={20} x={196} y={30} />
      {stars.map(([x, y]) => (
        <path
          d={`M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z`}
          fill={ornament}
          key={`${x}-${y}`}
          opacity="0.6"
        />
      ))}
    </>
  );
}

function Anniversary({ accent, ornament }: Colours) {
  const leaves = Array.from({ length: 7 }, (_, i) => i);
  return (
    <>
      {/* Laurel branches around the right side. */}
      {[1, -1].map((side) => (
        <g key={side} opacity="0.55" transform={`translate(290 110) scale(0.6 ${0.6 * side})`}>
          <path d="M0 96 C 34 70 44 34 30 0" fill="none" stroke={accent} strokeWidth="1.4" />
          {leaves.map((i) => (
            <ellipse
              cx={30 + Math.sin(i / 2.2) * 12}
              cy={90 - i * 13}
              fill={accent}
              key={i}
              rx="3.2"
              ry="8"
              transform={`rotate(${-40 + i * 6} ${30 + Math.sin(i / 2.2) * 12} ${90 - i * 13})`}
            />
          ))}
        </g>
      ))}
      {[
        [40, 28],
        [72, 196],
        [210, 24],
        [180, 204],
      ].map(([x, y], i) => (
        <rect fill={ornament} height="3" key={`${x}-${y}`} opacity="0.5" transform={`rotate(${i * 35} ${x} ${y})`} width="7" x={x} y={y} />
      ))}
    </>
  );
}

/** A national tricolour as a thin ribbon on the right edge, with the star of Cameroon when given. */
function Tricolour({ colours, star }: { colours: [string, string, string]; star?: string }) {
  return (
    <g>
      {colours.map((colour, i) => (
        <rect fill={colour} height="220" key={colour} opacity="0.9" width="6" x={322 + i * 6} y="0" />
      ))}
      {star && (
        <path
          d="M331.0 105.4 L332.1 108.5 L335.4 108.6 L332.7 110.6 L333.7 113.7 L331.0 111.8 L328.3 113.7 L329.3 110.6 L326.6 108.6 L329.9 108.5 Z"
          fill={star}
        />
      )}
    </g>
  );
}

function Partner({ accent, ornament }: Colours) {
  const rings = [60, 74, 88, 102, 116];
  return (
    <>
      <rect fill="none" height="204" opacity="0.6" rx="10" stroke={accent} strokeWidth="0.8" width="324" x="8" y="8" />
      {rings.map((r) => (
        <circle cx="320" cy="110" fill="none" key={r} opacity="0.35" r={r} stroke={ornament} strokeWidth="0.6" />
      ))}
    </>
  );
}

function Classic({ accent, ornament }: Colours) {
  const dots = Array.from({ length: 8 * 6 }, (_, i) => [190 + (i % 8) * 18, 56 + Math.floor(i / 8) * 18] as const);
  return (
    <>
      {dots.map(([x, y]) => (
        <circle cx={x} cy={y} fill={ornament} key={`${x}-${y}`} opacity="0.45" r="1.3" />
      ))}
      <line opacity="0.5" stroke={accent} strokeWidth="0.8" x1="20" x2="120" y1="200" y2="200" />
    </>
  );
}
