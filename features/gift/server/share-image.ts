import 'server-only';
import { isLocale, DEFAULT_LOCALE, type Locale } from '@/lib/constants';
import { renderShareImage } from '@/features/share-image';
import { getGiftMessages } from '../messages';
import { GIFT_PALETTES } from '../themes';
import { getPublicCard, getShowcaseEdition } from './gifts';

function palette(theme: keyof typeof GIFT_PALETTES) {
  const { surface, ink, muted, accent } = GIFT_PALETTES[theme];
  return { accent, palette: { background: surface, ink, muted } };
}

/**
 * Share image of /gift, in the decor of the edition on show, and of a card:
 * the greeting only, never the credit, which stays hidden until the scratch.
 */
export async function renderGiftShareImage(localeParam: string, code?: string) {
  const locale: Locale = isLocale(localeParam) ? localeParam : DEFAULT_LOCALE;
  const t = getGiftMessages(locale);

  if (code) {
    const card = await getPublicCard(code, locale).catch(() => null);
    if (card) {
      return renderShareImage({
        title: t.card.greeting(card.offeredBy, card.recipient),
        description: t.card.edition(card.edition.name),
        eyebrow: `${t.badge} · ${t.card.number(card.number, card.edition.total)}`,
        ...palette(card.edition.theme),
      });
    }
  }

  const edition = await getShowcaseEdition(locale).catch(() => null);
  return renderShareImage({
    title: edition ? t.heading(edition.total) : t.noEdition,
    description: edition ? `${t.card.edition(edition.name)} · ${t.left(edition.free)}` : t.seoDescription,
    eyebrow: edition ? t.themes[edition.theme] : t.badge,
    ...palette(edition?.theme ?? 'classic'),
  });
}
