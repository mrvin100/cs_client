'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { GiftTheme } from '../constants';
import { GIFT_PALETTES, type GiftPalette } from '../themes';

interface GiftAnimationProps {
  theme: GiftTheme;
  /** Particles per 10,000 px² of the area; the card uses fewer than the banner. */
  density?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  colour: string;
  angle: number;
  spin: number;
  life: number;
}

const MAX_PARTICLES = 90;
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

function spawn(effect: GiftPalette['effect'], colours: string[], width: number, height: number, anywhere: boolean): Particle {
  const base = {
    colour: pick(colours),
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.08,
    life: 1,
  };
  switch (effect) {
    case 'snow':
      return {
        ...base,
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -6,
        vx: (Math.random() - 0.5) * 0.3,
        vy: 0.25 + Math.random() * 0.55,
        size: 1 + Math.random() * 2.4,
      };
    case 'confetti':
      return {
        ...base,
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -8,
        vx: (Math.random() - 0.5) * 0.6,
        vy: 0.5 + Math.random() * 0.9,
        size: 3 + Math.random() * 4,
      };
    case 'fireworks': {
      // A spark of a burst somewhere in the upper half.
      const speed = 0.4 + Math.random() * 1.2;
      const direction = Math.random() * Math.PI * 2;
      return {
        ...base,
        x: width * (0.2 + Math.random() * 0.75),
        y: height * (0.1 + Math.random() * 0.45),
        vx: Math.cos(direction) * speed,
        vy: Math.sin(direction) * speed,
        size: 1 + Math.random() * 1.6,
        life: anywhere ? Math.random() : 1,
      };
    }
    default:
      return {
        ...base,
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 4,
        vx: (Math.random() - 0.5) * 0.15,
        vy: -(0.1 + Math.random() * 0.25),
        size: 0.8 + Math.random() * 1.6,
        life: anywhere ? Math.random() : 1,
      };
  }
}

/**
 * Light, live decor of an edition: snow at Christmas, sparks at New Year,
 * confetti in the national colours, gold dust otherwise. A 2D canvas that
 * pauses off screen and is not drawn at all when the visitor prefers reduced
 * motion.
 */
export function GiftAnimation({ theme, density = 0.6, className }: Readonly<GiftAnimationProps>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || reduceMotion) return;

    const { effect, particles: colours } = GIFT_PALETTES[theme];
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let frame = 0;
    let visible = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(MAX_PARTICLES, Math.round(((width * height) / 10_000) * density));
      particles = Array.from({ length: count }, () => spawn(effect, colours, width, height, true));
    };

    const draw = (p: Particle) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.fillStyle = p.colour;
      if (effect === 'confetti') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + (effect === 'snow' ? Math.sin(p.angle) * 0.2 : 0);
        p.y += p.vy;
        p.angle += p.spin;
        if (effect === 'fireworks') {
          p.vy += 0.012;
          p.life -= 0.008;
        } else if (effect === 'dust') {
          p.life -= 0.003;
        }
        const gone = p.life <= 0 || p.y > height + 10 || p.y < -10 || p.x < -10 || p.x > width + 10;
        if (gone) particles[i] = spawn(effect, colours, width, height, false);
        draw(particles[i]);
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    visibility.observe(canvas);
    const onVisibilityChange = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [theme, density, reduceMotion]);

  if (reduceMotion) return null;
  return <canvas aria-hidden="true" className={cn('pointer-events-none absolute inset-0 h-full w-full', className)} ref={canvasRef} />;
}
