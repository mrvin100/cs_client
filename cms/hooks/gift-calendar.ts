import type { Payload } from 'payload';
import type { GiftCalendar } from '../payload-types';
import { LOCALES } from '../../lib/constants';

const DAY_MS = 24 * 60 * 60 * 1000;

type Occasion = NonNullable<GiftCalendar['occasions']>[number];

const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);

type Timing = Pick<GiftCalendar, 'lead_days' | 'show_days_after' | 'claim_days_after'>;

/** Day of an occasion in a year, at midnight UTC. */
const occasionDay = (occasion: Pick<Occasion, 'month' | 'day'>, year: number) =>
  Date.UTC(year, occasion.month - 1, occasion.day);

/**
 * Dates of an occasion's edition: shown from `lead_days` before the day to
 * `show_days_after` after it; cards activable until `claim_days_after` after it.
 */
export function editionDates(occasion: Pick<Occasion, 'month' | 'day'>, year: number, timing: Timing) {
  const day = occasionDay(occasion, year);
  return {
    event_date: isoDay(day),
    starts_at: isoDay(day - timing.lead_days * DAY_MS),
    ends_at: isoDay(day + timing.show_days_after * DAY_MS),
    claim_until: isoDay(day + timing.claim_days_after * DAY_MS),
  };
}

/**
 * Creates, as drafts, the editions of the occasions coming up: from `lead_days`
 * before an occasion to `show_days_after` after it. Idempotent: an occasion
 * gets one edition per year. Returns the names of the editions it created.
 */
export async function createUpcomingGiftEditions(payload: Payload, now = Date.now()): Promise<string[]> {
  const calendar = await payload.findGlobal({ slug: 'gift-calendar', locale: 'all', depth: 0 });
  const occasions = (calendar.occasions ?? []) as Occasion[];
  const created: string[] = [];
  const thisYear = new Date(now).getUTCFullYear();

  for (const occasion of occasions) {
    if (!occasion.enabled) continue;
    for (const year of [thisYear, thisYear + 1]) {
      const day = occasionDay(occasion, year);
      const opens = day - calendar.lead_days * DAY_MS;
      const closes = day + calendar.show_days_after * DAY_MS;
      if (now < opens || now > closes) continue;

      const { totalDocs } = await payload.count({
        collection: 'gift-editions',
        where: { and: [{ occasion: { equals: occasion.key } }, { year: { equals: year } }] },
      });
      if (totalDocs > 0) continue;

      // Localized fields come back per locale with locale "all".
      const names = occasion.name as unknown as Record<string, string>;
      const [first, ...others] = LOCALES;
      const edition = await payload.create({
        collection: 'gift-editions',
        locale: first,
        data: {
          name: `${names[first]} ${year}`,
          status: 'draft',
          visibility: 'public',
          theme: occasion.theme,
          country: occasion.country ?? null,
          occasion: occasion.key,
          year,
          ...editionDates(occasion, year, calendar),
          validity_months: calendar.validity_months,
          allocation: (calendar.allocation ?? []).map(({ plan, schedule, days, count }) => ({ plan, schedule, days, count })),
        },
      });
      for (const locale of others) {
        await payload.update({
          collection: 'gift-editions',
          id: edition.id,
          locale,
          data: { name: `${names[locale] ?? names[first]} ${year}` },
        });
      }
      created.push(edition.name);
    }
  }
  return created;
}
