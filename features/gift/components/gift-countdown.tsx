'use client';

import { useSyncExternalStore } from 'react';

const SECOND = 1000;

function subscribe(onTick: () => void) {
  const id = window.setInterval(onTick, SECOND);
  return () => window.clearInterval(id);
}

const now = () => Math.floor(Date.now() / SECOND);

interface GiftCountdownProps {
  /** ISO date of the occasion. */
  target: string;
  label: string;
  units: { days: string; hours: string; minutes: string; seconds: string };
  className?: string;
}

/** Days, hours, minutes and seconds left before the occasion; nothing once it has come. */
export function GiftCountdown({ target, label, units, className }: Readonly<GiftCountdownProps>) {
  const seconds = useSyncExternalStore(subscribe, now, () => null);
  if (seconds === null) return null;
  const left = Math.floor(new Date(target).getTime() / SECOND) - seconds;
  if (left <= 0) return null;

  const parts = [
    [Math.floor(left / 86400), units.days],
    [Math.floor((left % 86400) / 3600), units.hours],
    [Math.floor((left % 3600) / 60), units.minutes],
    [left % 60, units.seconds],
  ] as const;

  return (
    <div aria-label={label} className={className} role="timer">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="flex items-end gap-3 sm:gap-4">
        {parts.map(([value, unit]) => (
          <div className="flex flex-col items-center" key={unit}>
            <span className="font-serif text-3xl leading-none tabular-nums sm:text-4xl">{String(value).padStart(2, '0')}</span>
            <span className="mt-1 text-[11px] tracking-[0.2em] uppercase opacity-70">{unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
