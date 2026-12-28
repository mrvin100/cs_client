/**
 * Gift calendar of story CS-13: the occasions that come back every year.
 *
 *   pnpm payload run scripts/content/cs-13.ts
 *
 * Safe to run more than once: the occasions are written, not appended. The
 * MRVIN100 anniversary is added in the admin (Gifts → Gift calendar) once its
 * date is set.
 */
import { getPayload } from 'payload';
import config from '../../payload.config';

const OCCASIONS = [
  { key: 'christmas', month: 12, day: 25, theme: 'christmas', name: { fr: 'Noël', en: 'Christmas' } },
  { key: 'new_year', month: 1, day: 1, theme: 'new_year', name: { fr: 'Nouvel An', en: 'New Year' } },
  {
    key: 'guinea_independence',
    month: 10,
    day: 2,
    theme: 'guinea',
    country: 'GN',
    name: { fr: 'Fête de l’indépendance de la Guinée', en: 'Guinea Independence Day' },
  },
  {
    key: 'cameroon_unity',
    month: 5,
    day: 20,
    theme: 'cameroon',
    country: 'CM',
    name: { fr: 'Fête de l’Unité du Cameroun', en: 'Cameroon National Unity Day' },
  },
] as const;

const payload = await getPayload({ config });
const context = () => ({ disableRevalidate: true });

const saved = await payload.updateGlobal({
  slug: 'gift-calendar',
  locale: 'fr',
  context: context(),
  data: {
    occasions: OCCASIONS.map(({ name, ...occasion }) => ({ ...occasion, name: name.fr, enabled: true })),
  },
});

// Same rows, English names: rows are matched by their ids.
await payload.updateGlobal({
  slug: 'gift-calendar',
  locale: 'en',
  context: context(),
  data: {
    occasions: (saved.occasions ?? []).map((row, index) => ({ ...row, name: OCCASIONS[index].name.en })),
  },
});

console.log(`[cs-13] Gift calendar: ${OCCASIONS.length} occasions.`);
process.exit(0);
