import type { ReactNode } from 'react';
import { DEFAULT_METADATA } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { GiftCountry, GiftTheme } from '../constants';
import { GIFT_PALETTES } from '../themes';
import { GiftAnimation } from './gift-animation';
import { GiftDecor } from './gift-decor';

interface GiftCardFaceProps {
  theme: GiftTheme;
  themeLabel: string;
  title: string;
  edition: string;
  number?: string;
  /** "For Maxime · offered by …", when the card has a recipient. */
  dedication?: string | null;
  /** Country the card is limited to, shown as its code. */
  country?: GiftCountry | null;
  /** Live decor (screen only; the printed card is still). */
  animated?: boolean;
  /** Bottom line: the revealed credit, or nothing. */
  children?: ReactNode;
  className?: string;
}

/**
 * Front of a card, at the 85 × 55 ratio of a business card. Sizes follow the
 * card's width (container units), so the same face serves the page, the share
 * preview and the printed card.
 */
export function GiftCardFace({
  theme,
  themeLabel,
  title,
  edition,
  number,
  dedication,
  country,
  animated = false,
  children,
  className,
}: Readonly<GiftCardFaceProps>) {
  const palette = GIFT_PALETTES[theme];
  return (
    <div
      className={cn('gift-card @container relative aspect-[85/55] w-full gift-card-shape overflow-hidden select-none', className)}
      style={{ background: palette.surface, color: palette.ink }}
    >
      <GiftDecor className="absolute inset-0 h-full w-full" theme={theme} />
      {animated && <GiftAnimation density={1.4} theme={theme} />}
      <div className="relative flex h-full flex-col justify-between p-[6cqw]">
        <div className="flex items-start justify-between gap-[3cqw]">
          <span className="text-[4.6cqw] font-bold tracking-tight">{DEFAULT_METADATA.SITE_NAME}</span>
          <span className="flex items-center gap-[1.5cqw]">
            {country && (
              <span
                className="rounded-[1cqw] px-[1.6cqw] py-[0.6cqw] text-[2.6cqw] font-bold tracking-wider"
                style={{ background: palette.accent, color: '#1B1814' }}
              >
                {country}
              </span>
            )}
            <span
              className="rounded-full border px-[2.4cqw] py-[0.8cqw] text-[2.6cqw] font-medium tracking-wide uppercase"
              style={{ borderColor: palette.accent, color: palette.accent }}
            >
              {themeLabel}
            </span>
          </span>
        </div>
        <div>
          <p className="font-serif text-[10cqw] leading-none">{title}</p>
          <p className="mt-[1.6cqw] text-[3.4cqw]" style={{ color: palette.muted }}>
            {edition}
          </p>
          {dedication && <p className="mt-[1cqw] truncate text-[3.4cqw] font-medium">{dedication}</p>}
        </div>
        <div className="flex items-end justify-between gap-[3cqw]">
          <div className="min-w-0 text-[3.6cqw] font-medium">{children}</div>
          {number && (
            <span className="shrink-0 text-[3cqw] font-semibold tabular-nums tracking-wider" style={{ color: palette.accent }}>
              {number}
            </span>
          )}
        </div>
      </div>
      {/* Foil sheen sweeping across the card (screen only, motion allowed). */}
      {animated && <span aria-hidden="true" className="gift-card-sheen pointer-events-none absolute inset-0" />}
    </div>
  );
}
