'use client';

import { useReducedMotion } from 'motion/react';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const MAX_TILT_DEG = 8;

/** Tilts its card toward the pointer, like a card held in the hand. */
export function GiftCardTilt({ children, className }: Readonly<{ children: ReactNode; className?: string }>) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  function move(event: PointerEvent<HTMLDivElement>) {
    const element = ref.current;
    if (!element || reduceMotion || event.pointerType !== 'mouse') return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    element.style.transform = `perspective(900px) rotateX(${(-y * MAX_TILT_DEG).toFixed(2)}deg) rotateY(${(x * MAX_TILT_DEG).toFixed(2)}deg)`;
  }

  function leave() {
    if (ref.current) ref.current.style.transform = '';
  }

  return (
    <div
      className={cn('transition-transform duration-300 ease-out will-change-transform', className)}
      onPointerLeave={leave}
      onPointerMove={move}
      ref={ref}
    >
      {children}
    </div>
  );
}
