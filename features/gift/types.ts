import { z } from 'zod';
import type { GiftCountry, GiftPlan, GiftSchedule, GiftTheme } from './constants';

/** Cards of one kind in an edition, as the public page shows them. */
export interface PublicCardKind {
  plan: GiftPlan;
  planName: string;
  schedule: GiftSchedule;
  days: number;
  valueUsd: number;
  count: number;
  free: number;
}

/** An edition as the public page shows it: no card codes, no holders. */
export interface PublicEdition {
  name: string;
  theme: GiftTheme;
  country: GiftCountry | null;
  kinds: PublicCardKind[];
  message: string | null;
  /** Day of the occasion, for the countdown. */
  eventDate: string | null;
  startsAt: string;
  claimUntil: string;
  validityMonths: number;
  total: number;
  free: number;
  upcoming: boolean;
}

/** A card as its holder sees it. */
export interface PublicCard {
  code: string;
  number: number;
  edition: PublicEdition;
  plan: GiftPlan;
  planName: string;
  schedule: GiftSchedule;
  days: number;
  valueUsd: number;
  recipient: string | null;
  offeredBy: string;
  /** open: can be activated · claimed: already activated · closed: expired or withdrawn. */
  state: 'open' | 'claimed' | 'closed';
  expiresAt: string | null;
}

/** Activation form, checked the same way in the browser and on the server. */
export const claimSchema = z.object({
  code: z.string().trim().min(10).max(40),
  name: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(6).max(40),
  givenBy: z.string().trim().min(2).max(160),
  project: z.string().trim().min(20).max(2000),
  /** Required when the edition is limited to one country. */
  establishedInCountry: z.boolean().optional(),
  acceptTerms: z.literal(true),
});

export type ClaimInput = z.infer<typeof claimSchema>;
