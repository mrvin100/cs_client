'use client';

import { useReducedMotion } from 'motion/react';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const MAX_TILT_DEG = 10;

interface GiftCardTiltProps {
  children: ReactNode;
  className?: string;
  /** Sway by itself on touch screens, where there is no pointer to follow. */
  idle?: boolean;
}

/**
 * Tilts its card toward the pointer, like a card held in the hand, with a
 * holographic light that follows the pointer.
 */
export function GiftCardTilt({ children, className, idle = false }: Readonly<GiftCardTiltProps>) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  function move(event: PointerEvent<HTMLDivElement>) {
    const element = ref.current;
    if (!element || reduceMotion || event.pointerType !== 'mouse') return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    element.style.transform = `perspective(900px) rotateX(${((0.5 - y) * MAX_TILT_DEG).toFixed(2)}deg) rotateY(${((x - 0.5) * MAX_TILT_DEG).toFixed(2)}deg)`;
    element.style.setProperty('--gift-x', `${(x * 100).toFixed(1)}%`);
    element.style.setProperty('--gift-y', `${(y * 100).toFixed(1)}%`);
  }

  function leave() {
    if (ref.current) ref.current.style.transform = '';
  }

  return (
    <div
      className={cn('gift-tilt gift-card-shape relative transition-transform duration-300 ease-out will-change-transform', idle && 'gift-tilt-idle', className)}
      onPointerLeave={leave}
      onPointerMove={move}
      ref={ref}
    >
      {children}
      <span aria-hidden="true" className="gift-holo gift-card-shape pointer-events-none absolute inset-0" />
    </div>
  );
}
