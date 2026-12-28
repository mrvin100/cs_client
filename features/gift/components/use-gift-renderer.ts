'use client';

import { useSyncExternalStore } from 'react';

/**
 * How much animation the device gets: `three` for the 3D scene, `lite` for
 * the 2D canvas, `still` for none at all (reduced motion, or before the
 * browser is known).
 */
export type GiftRenderer = 'three' | 'lite' | 'still';

interface DeviceHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

let detected: GiftRenderer | null = null;

function detect(): GiftRenderer {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'still';
  const nav = navigator as Navigator & DeviceHints;
  if (nav.connection?.saveData || /(^|-)(2g|3g)$/.test(nav.connection?.effectiveType ?? '')) return 'lite';
  if ((nav.deviceMemory ?? 4) < 4 || (nav.hardwareConcurrency ?? 4) < 4) return 'lite';
  try {
    if (!document.createElement('canvas').getContext('webgl2')) return 'lite';
  } catch {
    return 'lite';
  }
  return 'three';
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reset = () => {
    detected = null;
    onChange();
  };
  query.addEventListener('change', reset);
  return () => query.removeEventListener('change', reset);
}

function snapshot(): GiftRenderer {
  detected ??= detect();
  return detected;
}

export function useGiftRenderer(): GiftRenderer {
  return useSyncExternalStore(subscribe, snapshot, () => 'still');
}
