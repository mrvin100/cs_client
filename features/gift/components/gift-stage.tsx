'use client';

import { motion } from 'motion/react';
import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { GiftTheme } from '../constants';
import { GIFT_PALETTES } from '../themes';
import { GiftAnimation } from './gift-animation';
import { MotifSvg, PATTERN_TILE_SIZE, PatternTile } from './gift-motifs';
import { useGiftRenderer } from './use-gift-renderer';

// three.js is only downloaded by the devices that render the 3D scene.
const GiftScene3D = dynamic(() => import('./gift-scene-3d'), { ssr: false });

/** Where the motifs of an occasion sit in the banner: the main one large on the right. */
const SLOTS = [
  'right-[-4%] top-[8%] w-[min(42vw,420px)]',
  'left-[-3%] bottom-[6%] w-[min(26vw,240px)]',
  'left-[14%] top-[10%] w-[min(10vw,96px)]',
  'right-[22%] bottom-[8%] w-[min(9vw,84px)]',
];

interface GiftStageProps {
  theme: GiftTheme;
  children: ReactNode;
  className?: string;
}

/**
 * The banner of an occasion: its colours, its textile pattern and motifs in
 * watermark, and its live decor, in 3D where the device allows it, in 2D on
 * modest devices, still when the visitor prefers reduced motion.
 */
export function GiftStage({ theme, children, className }: Readonly<GiftStageProps>) {
  const palette = GIFT_PALETTES[theme];
  const renderer = useGiftRenderer();
  const moving = renderer !== 'still';

  return (
    <section className={cn('relative isolate overflow-hidden', className)} style={{ background: palette.surface, color: palette.ink }}>
      {palette.pattern && (
        <svg aria-hidden="true" className="gift-pattern-drift pointer-events-none absolute -inset-12 h-[calc(100%+6rem)] w-[calc(100%+6rem)] opacity-[0.09]">
          <defs>
            <pattern height={PATTERN_TILE_SIZE * 1.4} id={`gift-stage-${theme}`} patternUnits="userSpaceOnUse" width={PATTERN_TILE_SIZE * 1.4}>
              <g transform="scale(1.4)">
                <PatternTile color={palette.ornament} name={palette.pattern} />
              </g>
            </pattern>
          </defs>
          <rect fill={`url(#gift-stage-${theme})`} height="100%" width="100%" />
        </svg>
      )}

      {palette.motifs.slice(0, SLOTS.length).map((motif, index) => (
        <motion.div
          animate={moving ? { y: [0, -14, 0], rotate: [0, index % 2 ? -3 : 3, 0] } : undefined}
          aria-hidden="true"
          className={cn('pointer-events-none absolute', SLOTS[index])}
          key={motif}
          style={{ opacity: index === 0 ? 0.16 : 0.12 }}
          transition={{ duration: 10 + index * 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <MotifSvg className="h-auto w-full" color={palette.accent} name={motif} />
        </motion.div>
      ))}

      {renderer === 'three' && <GiftScene3D theme={theme} />}
      {renderer === 'lite' && <GiftAnimation theme={theme} />}

      <div className="relative">{children}</div>
    </section>
  );
}
