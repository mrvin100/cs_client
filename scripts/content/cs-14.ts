/**
 * Gift calendar of story CS-14: the MRVIN100 anniversary (14 October) and the
 * new timing rules, then the same timing applied to the editions not yet
 * published.
 *
 *   pnpm payload run scripts/content/cs-14.ts
 *
 * Safe to run more than once. Published editions are never changed.
 */
import { getPayload } from 'payload';
import config from '../../payload.config';
import { editionDates } from '../../cms/hooks/gift-calendar';

const ANNIVERSARY = {
  key: 'mrvin100_anniversary',
  month: 10,
  day: 14,
  theme: 'anniversary',
  name: { fr: 'Anniversaire MRVIN100', en: 'MRVIN100 anniversary' },
} as const;

const TIMING = { lead_days: 7, show_days_after: 1, claim_days_after: 90 };

const payload = await getPayload({ config });
const context = () => ({ disableRevalidate: true });

const current = await payload.findGlobal({ slug: 'gift-calendar', locale: 'fr', depth: 0 });
const rows = (current.occasions ?? []).filter((row) => row.key !== ANNIVERSARY.key);
const { name, ...anniversary } = ANNIVERSARY;

const saved = await payload.updateGlobal({
  slug: 'gift-calendar',
  locale: 'fr',
  context: context(),
  data: { ...TIMING, occasions: [...rows, { ...anniversary, name: name.fr, enabled: true }] },
});

// English name of the anniversary row; the other rows keep theirs.
const english = await payload.findGlobal({ slug: 'gift-calendar', locale: 'en', depth: 0 });
await payload.updateGlobal({
  slug: 'gift-calendar',
  locale: 'en',
  context: context(),
  data: {
    occasions: (english.occasions ?? []).map((row) => (row.key === ANNIVERSARY.key ? { ...row, name: name.en } : row)),
  },
});

const occasions = new Map((saved.occasions ?? []).map((row) => [row.key, row]));
const { docs: drafts } = await payload.find({
  collection: 'gift-editions',
  where: { and: [{ status: { equals: 'draft' } }, { occasion: { exists: true } }] },
  depth: 0,
  pagination: false,
});
for (const edition of drafts) {
  const occasion = edition.occasion ? occasions.get(edition.occasion) : undefined;
  if (!occasion || !edition.year) continue;
  await payload.update({
    collection: 'gift-editions',
    id: edition.id,
    context: context(),
    data: editionDates(occasion, edition.year, saved),
  });
  console.log(`[cs-14] Draft ${edition.name}: dates updated.`);
}

console.log(`[cs-14] Gift calendar: ${saved.occasions?.length ?? 0} occasions, ${TIMING.lead_days} days ahead, ${TIMING.claim_days_after} days to activate.`);
process.exit(0);
