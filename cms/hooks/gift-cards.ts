import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type PayloadHandler,
  type PayloadRequest,
} from 'payload';
import {
  GIFT_PLAN_INDEX,
  generateGiftCode,
  giftCredit,
  type GiftCardStatus,
  type GiftEvent,
  type GiftPlan,
  type GiftSchedule,
} from '../../features/gift/constants';
import { LOCALES, type Locale } from '../../lib/constants';

interface Allocation {
  plan: GiftPlan;
  schedule: GiftSchedule;
  days: number;
  count: number;
}

interface PricingPlan {
  name?: string | null;
  monthly_price?: string | null;
  annual_price?: string | null;
}

interface HistoryEntry {
  at: string;
  event: GiftEvent;
  by?: string | null;
  detail?: string | null;
}

/** The pricing block of the home page holds the plans and their prices. */
const PRICING_PAGE = 'home';
const PRICING_BLOCK = 'pricing';

async function pricingPlans(req: PayloadRequest, locale: Locale): Promise<PricingPlan[]> {
  const { docs } = await req.payload.find({
    collection: 'pages',
    where: { slug: { equals: PRICING_PAGE } },
    locale,
    fallbackLocale: false,
    depth: 0,
    limit: 1,
    req,
  });
  const layout = (docs[0]?.layout ?? []) as Array<{ blockType?: string; plans?: PricingPlan[] }>;
  return layout.find((block) => block.blockType === PRICING_BLOCK)?.plans ?? [];
}

const toAmount = (price: string | null | undefined) => Number(String(price ?? '').replace(/[^\d.]/g, ''));

/**
 * Service credit and localized name of a card, from the prices published on
 * the site. Part-time is the plan's first price, full-time its second.
 */
async function cardTerms(req: PayloadRequest, { plan, schedule, days }: Omit<Allocation, 'count'>) {
  const index = GIFT_PLAN_INDEX[plan];
  const names = {} as Record<Locale, string>;
  let monthly = 0;
  for (const locale of LOCALES) {
    const entry = (await pricingPlans(req, locale))[index];
    if (!entry) throw new APIError(`The pricing block of the home page has no plan ${index + 1} (${locale}).`, 400);
    names[locale] = entry.name ?? plan;
    monthly ||= toAmount(schedule === 'part_time' ? entry.monthly_price : entry.annual_price);
  }
  if (!monthly) throw new APIError(`The ${plan} plan has no ${schedule} price on the home page.`, 400);
  return { names, value: giftCredit(monthly, days) };
}

const actor = (req: PayloadRequest) =>
  (req.user && 'email' in req.user ? String(req.user.email) : null) ?? (req.context.giftActor as string | undefined) ?? 'site';

/** After an edition is saved, create the cards its allocation is still missing. */
export const createMissingGiftCards: CollectionAfterChangeHook = async ({ doc, req }) => {
  const allocation = (doc.allocation ?? []) as Allocation[];
  const { docs: existing } = await req.payload.find({
    collection: 'gift-cards',
    where: { edition: { equals: doc.id } },
    depth: 0,
    pagination: false,
    req,
  });
  let number = existing.reduce((max, card) => Math.max(max, card.number ?? 0), 0);

  for (const entry of allocation) {
    const same = existing.filter(
      (card) => card.plan === entry.plan && card.schedule === entry.schedule && card.days === entry.days,
    ).length;
    if (same >= entry.count) continue;
    const { names, value } = await cardTerms(req, entry);
    for (let i = same; i < entry.count; i++) {
      number += 1;
      const [first, ...others] = LOCALES;
      const card = await req.payload.create({
        collection: 'gift-cards',
        locale: first,
        data: {
          edition: doc.id,
          number,
          plan: entry.plan,
          schedule: entry.schedule,
          days: entry.days,
          value_usd: value,
          plan_name: names[first],
          status: 'available',
        },
        req,
      });
      for (const locale of others) {
        await req.payload.update({ collection: 'gift-cards', id: card.id, locale, data: { plan_name: names[locale] }, req });
      }
    }
  }
  return doc;
};

/** Code on creation, and a dated line in the history for each meaningful change. */
export const recordGiftCardHistory: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  const history: HistoryEntry[] = [...((data.history ?? originalDoc?.history ?? []) as HistoryEntry[])];
  const line = (event: GiftEvent, detail?: string) =>
    history.push({ at: new Date().toISOString(), event, by: actor(req), detail: detail ?? null });

  if (operation === 'create') {
    data.code ||= generateGiftCode();
    line('created');
  } else {
    const recipient = typeof data.recipient_name === 'string' ? data.recipient_name.trim() : undefined;
    if (recipient && recipient !== (originalDoc?.recipient_name ?? '')) {
      line('handed_over', `${recipient}, offered by ${data.offered_by ?? originalDoc?.offered_by ?? ''}`);
      if ((data.status ?? originalDoc?.status) === 'available') data.status = 'handed_over';
    }
    const before = originalDoc?.status as GiftCardStatus | undefined;
    const after = data.status as GiftCardStatus | undefined;
    if (after && before && after !== before) {
      if (after === 'claimed' && req.context.giftClaim) line('claimed', String(req.context.giftClaim));
      else if (!(after === 'handed_over' && recipient)) line('status', `${before} → ${after}`);
    }
  }
  data.history = history;
  return data;
};

/** GET /api/gift-editions/:id/draw — a random card of the edition that nobody holds yet. */
export const drawGiftCard: PayloadHandler = async (req) => {
  if (!req.user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { docs } = await req.payload.find({
    collection: 'gift-cards',
    where: { and: [{ edition: { equals: req.routeParams?.id } }, { status: { equals: 'available' } }] },
    depth: 0,
    pagination: false,
    select: { code: true, number: true },
    req,
  });
  if (docs.length === 0) return Response.json({ error: 'No free card left in this edition.' }, { status: 404 });
  const [random] = crypto.getRandomValues(new Uint32Array(1));
  const card = docs[random % docs.length];
  return Response.json({ id: card.id, code: card.code, number: card.number });
};
