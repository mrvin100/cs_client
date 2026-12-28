import 'server-only';
import config from '@payload-config';
import { getPayload } from 'payload';
import type { GiftCard, GiftEdition } from '@/cms/payload-types';
import { DEFAULT_METADATA, type Locale } from '@/lib/constants';
import {
  CLAIMABLE_STATUSES,
  GIFT_CODE_PATTERN,
  normalizeGiftCode,
  type GiftCountry,
  type GiftTheme,
} from '../constants';
import type { ClaimInput, PublicCard, PublicCardKind, PublicEdition } from '../types';

/*
 * Gift cards are private records (editors only). The site reads them through
 * the local API and returns only what a card holder may see. Draft editions
 * and their cards do not exist for the public.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** A date field holds a day: the edition opens at its first instant and closes after its last. */
const startOfDay = (value: string) => new Date(new Date(value).toISOString().slice(0, 10)).getTime();
const endOfDay = (value: string) => startOfDay(value) + DAY_MS - 1;

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}

const isClaimable = (card: Pick<GiftCard, 'status'>) => CLAIMABLE_STATUSES.includes(card.status);

async function toPublicEdition(edition: GiftEdition, locale: Locale, now: number): Promise<PublicEdition> {
  const payload = await getPayload({ config });
  const { docs: cards } = await payload.find({
    collection: 'gift-cards',
    where: { edition: { equals: edition.id } },
    locale,
    depth: 0,
    pagination: false,
    sort: 'number',
    select: { status: true, plan: true, plan_name: true, schedule: true, days: true, value_usd: true },
  });

  const kinds = new Map<string, PublicCardKind>();
  for (const card of cards) {
    const key = `${card.plan}-${card.schedule}-${card.days}`;
    const kind = kinds.get(key) ?? {
      plan: card.plan,
      planName: card.plan_name ?? card.plan,
      schedule: card.schedule,
      days: card.days,
      valueUsd: card.value_usd,
      count: 0,
      free: 0,
    };
    kind.count += 1;
    if (isClaimable(card)) kind.free += 1;
    kinds.set(key, kind);
  }

  return {
    name: edition.name,
    theme: edition.theme as GiftTheme,
    country: (edition.country as GiftCountry | null | undefined) ?? null,
    // The most valuable cards first.
    kinds: [...kinds.values()].sort((a, b) => b.valueUsd - a.valueUsd),
    message: edition.message ?? null,
    eventDate: edition.event_date ?? null,
    startsAt: edition.starts_at,
    claimUntil: edition.claim_until,
    validityMonths: edition.validity_months,
    total: cards.length,
    free: cards.filter(isClaimable).length,
    upcoming: startOfDay(edition.starts_at) > now,
  };
}

/** The published public edition on show today, else the next one, else none. */
export async function getShowcaseEdition(locale: Locale): Promise<PublicEdition | null> {
  const payload = await getPayload({ config });
  const now = Date.now();
  const { docs } = await payload.find({
    collection: 'gift-editions',
    where: { and: [{ visibility: { equals: 'public' } }, { status: { equals: 'published' } }] },
    locale,
    depth: 0,
    pagination: false,
    sort: 'starts_at',
  });
  const current = docs.find((e) => startOfDay(e.starts_at) <= now && now <= endOfDay(e.ends_at));
  const next = docs.find((e) => startOfDay(e.starts_at) > now);
  const edition = current ?? next;
  return edition ? toPublicEdition(edition, locale, now) : null;
}

async function findCard(code: string, locale: Locale) {
  const normalized = normalizeGiftCode(code);
  if (!GIFT_CODE_PATTERN.test(normalized)) return null;
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'gift-cards',
    where: { code: { equals: normalized } },
    locale,
    depth: 1,
    limit: 1,
  });
  const card = docs[0];
  const edition = card && typeof card.edition === 'object' ? card.edition : null;
  return card && edition?.status === 'published' ? { card, edition } : null;
}

function cardState(card: GiftCard, edition: GiftEdition, now: number): PublicCard['state'] {
  if (card.claim?.claimed_at) return 'claimed';
  if (!isClaimable(card)) return 'closed';
  return now > endOfDay(edition.claim_until) ? 'closed' : 'open';
}

/** What the page shows for a code; null when no published card has it. */
export async function getPublicCard(code: string, locale: Locale): Promise<PublicCard | null> {
  const found = await findCard(code, locale);
  if (!found?.card.code) return null;
  const { card, edition } = found;
  const now = Date.now();
  return {
    code: found.card.code,
    number: card.number,
    edition: await toPublicEdition(edition, locale, now),
    plan: card.plan,
    planName: card.plan_name ?? card.plan,
    schedule: card.schedule,
    days: card.days,
    valueUsd: card.value_usd,
    recipient: card.recipient_name?.trim() || null,
    offeredBy: card.offered_by?.trim() || DEFAULT_METADATA.SITE_NAME,
    state: cardState(card, edition, now),
    expiresAt: card.claim?.expires_at ?? null,
  };
}

export type ClaimResult =
  | { ok: true; card: PublicCard }
  | { ok: false; reason: 'not_found' | 'claimed' | 'closed' | 'country' };

/** Activates a card once: the first valid activation wins. */
export async function claimGiftCard(input: ClaimInput, locale: Locale): Promise<ClaimResult> {
  const found = await findCard(input.code, locale);
  if (!found) return { ok: false, reason: 'not_found' };
  const { card, edition } = found;
  const now = new Date();
  const state = cardState(card, edition, now.getTime());
  if (state !== 'open') return { ok: false, reason: state };
  if (edition.country && !input.establishedInCountry) return { ok: false, reason: 'country' };

  const payload = await getPayload({ config });
  const { docs } = await payload.update({
    collection: 'gift-cards',
    // The status condition makes the update a no-op if someone activated the card meanwhile.
    where: { and: [{ id: { equals: card.id } }, { status: { in: [...CLAIMABLE_STATUSES] } }] },
    data: {
      status: 'claimed',
      claim: {
        name: input.name,
        company: input.company,
        email: input.email,
        phone: input.phone,
        given_by: input.givenBy,
        project: input.project,
        claimed_at: now.toISOString(),
        expires_at: addMonths(now, edition.validity_months).toISOString(),
      },
    },
    context: { giftActor: input.email, giftClaim: `${input.company} (${input.name}), given by ${input.givenBy}` },
    depth: 0,
  });
  if (docs.length === 0) return { ok: false, reason: 'claimed' };

  const updated = await getPublicCard(input.code, locale);
  return updated ? { ok: true, card: updated } : { ok: false, reason: 'not_found' };
}
