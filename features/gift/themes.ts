import type { GiftMotif, GiftPattern } from './components/gift-motifs';
import type { GiftTheme } from './constants';

/** Colours of an edition's decor, shared by the page and the printed card. */
export interface GiftPalette {
  /** Card and banner background (CSS gradient). */
  surface: string;
  /** Main text on the surface. */
  ink: string;
  /** Secondary text on the surface. */
  muted: string;
  /** Foil colour: numbers, rules, ornaments. */
  accent: string;
  /** Second ornament colour. */
  ornament: string;
  /** Live animation over the card and the banner. */
  effect: 'snow' | 'fireworks' | 'confetti' | 'dust';
  /** Colours of the animated particles. */
  particles: string[];
  /** Textile pattern in watermark, if any. */
  pattern: GiftPattern | null;
  /** African motifs of the occasion, the main one first. */
  motifs: GiftMotif[];
}

export const GIFT_PALETTES: Record<GiftTheme, GiftPalette> = {
  christmas: {
    surface: 'linear-gradient(135deg, #1F3A2E 0%, #142A20 60%, #0F1F18 100%)',
    ink: '#F7F1E3',
    muted: 'rgba(247, 241, 227, 0.72)',
    accent: '#D4B26A',
    ornament: '#B8433F',
    effect: 'snow',
    particles: ['#FFFFFF', '#F7F1E3'],
    pattern: 'ndop',
    motifs: ['cowrie', 'star'],
  },
  new_year: {
    surface: 'linear-gradient(135deg, #1B1824 0%, #14121A 55%, #0B0A10 100%)',
    ink: '#F6F0E1',
    muted: 'rgba(246, 240, 225, 0.7)',
    accent: '#D8B25A',
    ornament: '#EAD8A8',
    effect: 'fireworks',
    particles: ['#D8B25A', '#EAD8A8', '#FFFFFF'],
    pattern: 'bogolan',
    motifs: ['cowrie', 'star'],
  },
  anniversary: {
    surface: 'linear-gradient(135deg, #49423D 0%, #37322F 60%, #2A2623 100%)',
    ink: '#FBFAF9',
    muted: 'rgba(251, 250, 249, 0.72)',
    accent: '#D08A52',
    ornament: '#E9C9A8',
    effect: 'confetti',
    particles: ['#D08A52', '#E9C9A8', '#FBFAF9'],
    pattern: 'bogolan',
    motifs: ['lion', 'cowrie'],
  },
  guinea: {
    surface: 'linear-gradient(135deg, #2E211A 0%, #211812 60%, #17110D 100%)',
    ink: '#FBF6EC',
    muted: 'rgba(251, 246, 236, 0.72)',
    accent: '#FCD116',
    ornament: '#CE1126',
    effect: 'confetti',
    particles: ['#CE1126', '#FCD116', '#009460'],
    pattern: 'lepi',
    motifs: ['nimba', 'djembe', 'cowrie'],
  },
  cameroon: {
    surface: 'linear-gradient(135deg, #0F4434 0%, #0A3226 60%, #072219 100%)',
    ink: '#FBF8EE',
    muted: 'rgba(251, 248, 238, 0.74)',
    accent: '#FCD116',
    ornament: '#CE1126',
    effect: 'confetti',
    particles: ['#007A5E', '#CE1126', '#FCD116'],
    pattern: 'ndop',
    motifs: ['spider', 'leopard', 'cowrie', 'star'],
  },
  partner: {
    surface: 'linear-gradient(135deg, #FBFAF9 0%, #F4F1EC 100%)',
    ink: '#37322F',
    muted: 'rgba(55, 50, 47, 0.68)',
    accent: '#A8834A',
    ornament: '#C9B48A',
    effect: 'dust',
    particles: ['#A8834A', '#C9B48A'],
    pattern: null,
    motifs: ['cowrie'],
  },
  classic: {
    surface: 'linear-gradient(135deg, #37322F 0%, #2C2826 100%)',
    ink: '#F7F5F3',
    muted: 'rgba(247, 245, 243, 0.7)',
    accent: '#C9B8A6',
    ornament: '#8C817A',
    effect: 'dust',
    particles: ['#C9B8A6', '#F7F5F3'],
    pattern: 'ndop',
    motifs: ['cowrie'],
  },
};
