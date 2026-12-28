/*
 * Gift cards: one source of truth for the lists shared by the CMS model, the
 * server and the pages. Nothing here reads the database.
 */

/** Decor of an edition, on the page and on the printed card. */
export const GIFT_THEMES = ['christmas', 'new_year', 'anniversary', 'guinea', 'cameroon', 'partner', 'classic'] as const;
export type GiftTheme = (typeof GIFT_THEMES)[number];

/** Countries where MRVIN100 works. A national-day edition is valid only for a company established there. */
export const GIFT_COUNTRIES = ['GN', 'CM'] as const;
export type GiftCountry = (typeof GIFT_COUNTRIES)[number];

/** Editions are created ahead of their occasion as drafts; an editor publishes them. */
export const GIFT_EDITION_STATUSES = ['draft', 'published'] as const;

/** Public editions are shown on /gift; private ones (a partner's anniversary) only through their cards. */
export const GIFT_VISIBILITIES = ['public', 'private'] as const;

/**
 * Plans a card may cover: the first two plans of the pricing block on the home
 * page (Starter and Popular). Premium is never given.
 */
export const GIFT_PLANS = ['starter', 'popular'] as const;
export type GiftPlan = (typeof GIFT_PLANS)[number];
export const GIFT_PLAN_INDEX: Record<GiftPlan, number> = { starter: 0, popular: 1 };

/** Part-time is the plan's first price, full-time its second (pricing block toggle). */
export const GIFT_SCHEDULES = ['full_time', 'part_time'] as const;
export type GiftSchedule = (typeof GIFT_SCHEDULES)[number];

/** A card covers a number of days of a plan; a month counts 30 days. */
export const DAYS_PER_MONTH = 30;
export const GIFT_MAX_DAYS = 90;

/** Service credit of a card: the plan's monthly price prorated to its days, to the dollar. */
export const giftCredit = (monthlyPrice: number, days: number) => Math.round((monthlyPrice * days) / DAYS_PER_MONTH);

/** Life of a card. Only an available or handed-over card can be activated. */
export const GIFT_CARD_STATUSES = [
  'available',
  'handed_over',
  'claimed',
  'in_progress',
  'used',
  'expired',
  'void',
] as const;
export type GiftCardStatus = (typeof GIFT_CARD_STATUSES)[number];
export const CLAIMABLE_STATUSES: readonly GiftCardStatus[] = ['available', 'handed_over'];

export const GIFT_EVENTS = ['created', 'handed_over', 'claimed', 'status', 'note'] as const;
export type GiftEvent = (typeof GIFT_EVENTS)[number];

/** Crockford base 32: no I, L, O or U, so a code read aloud or typed is unambiguous. */
const CODE_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const CODE_GROUPS = 3;
const CODE_GROUP_LENGTH = 4;
const CODE_PREFIX = 'MRV';

/** A new card code, e.g. MRV-7K4Q-9PZD-2HXM (60 random bits). */
export function generateGiftCode(): string {
  // 32 divides 256: the low 5 bits of a random byte pick a character without bias.
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_GROUPS * CODE_GROUP_LENGTH));
  const chars = Array.from(bytes, (byte) => CODE_ALPHABET[byte & 31]).join('');
  const groups = chars.match(new RegExp(`.{${CODE_GROUP_LENGTH}}`, 'g')) ?? [];
  return [CODE_PREFIX, ...groups].join('-');
}

/** A code as typed by a person: case, spaces and look-alike letters forgiven. */
export function normalizeGiftCode(input: string): string {
  const raw = input
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '')
    .replace(/[IL]/g, '1')
    .replace(/O/g, '0');
  const body = raw.startsWith(CODE_PREFIX) ? raw.slice(CODE_PREFIX.length) : raw;
  const groups = body.match(new RegExp(`.{1,${CODE_GROUP_LENGTH}}`, 'g')) ?? [];
  return [CODE_PREFIX, ...groups].join('-');
}

export const GIFT_CODE_PATTERN = new RegExp(
  `^${CODE_PREFIX}(-[${CODE_ALPHABET}]{${CODE_GROUP_LENGTH}}){${CODE_GROUPS}}$`,
);
