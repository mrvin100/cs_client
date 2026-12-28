'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ScratchRevealProps {
  /** Foil colour, from the edition's palette. */
  foil: string;
  hint: string;
  revealLabel: string;
  /** Called once, when the content is uncovered. */
  onReveal?: () => void;
  children: ReactNode;
  className?: string;
}

/** Share of the foil to scratch off before the rest falls away. */
const REVEAL_AT = 0.45;
const BRUSH = 22;

/**
 * A scratch-off panel. Pointer, finger or the "Reveal" button uncover the
 * content; with reduced motion the button is the only way and nothing fades.
 */
export function ScratchReveal({ foil, hint, revealLabel, onReveal, children, className }: Readonly<ScratchRevealProps>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const reduceMotion = useReducedMotion();
  const onRevealRef = useRef(onReveal);
  useEffect(() => {
    onRevealRef.current = onReveal;
  });

  useEffect(() => {
    if (revealed) onRevealRef.current?.();
  }, [revealed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx || revealed) return;

    const paint = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, foil);
      gradient.addColorStop(0.5, '#F3E7C9');
      gradient.addColorStop(1, foil);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(55, 50, 47, 0.85)';
      ctx.font = '500 14px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hint, width / 2, height / 2, width - 32);
    };
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);

    let scratching = false;
    let strokes = 0;
    const cleared = () => {
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let transparent = 0;
      // Every 16th pixel is enough to estimate the share scratched off.
      for (let i = 3; i < data.length; i += 64) if (data[i] === 0) transparent += 1;
      return transparent / (data.length / 64);
    };
    const scratch = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(event.clientX - rect.left, event.clientY - rect.top, BRUSH, 0, Math.PI * 2);
      ctx.fill();
      strokes += 1;
      if (strokes % 12 === 0 && cleared() > REVEAL_AT) setRevealed(true);
    };
    const down = (event: PointerEvent) => {
      scratching = true;
      canvas.setPointerCapture(event.pointerId);
      scratch(event);
    };
    const move = (event: PointerEvent) => scratching && scratch(event);
    const up = () => {
      scratching = false;
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    return () => {
      observer.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
    };
  }, [foil, hint, revealed]);

  return (
    <div className={cn('relative', className)}>
      <div aria-hidden={!revealed} aria-live="polite">
        {children}
      </div>
      {!revealed && (
        <>
          <canvas
            aria-hidden="true"
            className={cn('absolute inset-0 h-full w-full touch-none rounded-[inherit]', reduceMotion ? 'pointer-events-none' : 'cursor-grab')}
            ref={canvasRef}
          />
          <button
            className="absolute right-3 bottom-3 rounded-full bg-brand-ink px-4 py-1.5 text-sm font-medium text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
            onClick={() => setRevealed(true)}
            type="button"
          >
            {revealLabel}
          </button>
        </>
      )}
    </div>
  );
}
