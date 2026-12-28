import type { Metadata } from 'next';
import { cache } from 'react';
import { LocaleLink } from '@/components/locale-link';
import { GIFT_SEGMENT, GiftCardExperience, getGiftMessages } from '@/features/gift';
import { generateMetadataObject } from '@/lib/metadata';
import { getCaller } from '@/trpc/server';

/** A card's state changes when it is activated: never served from a cache. */
export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string; code: string }>;
}

const getCard = cache(async (code: string, locale: string) => {
  const caller = await getCaller();
  return caller.gift.card({ code: decodeURIComponent(code), locale }).catch(() => null);
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, code } = await params;
  const t = getGiftMessages(locale);
  const card = await getCard(code, locale);
  const title = card ? t.card.greeting(card.offeredBy, card.recipient) : t.seoTitle;
  const metadata = generateMetadataObject(
    null,
    { title, description: card ? t.card.edition(card.edition.name) : t.seoDescription },
    { locale, slug: `${GIFT_SEGMENT}/${code}` },
  );
  // A card's page is personal: shared by link, never indexed.
  return { ...metadata, robots: { index: false, follow: false } };
}

export default async function GiftCardPage({ params }: Readonly<PageProps>) {
  const { locale, code } = await params;
  const t = getGiftMessages(locale);
  const card = await getCard(code, locale);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[1060px] flex-col gap-6 px-4 pt-24 pb-16 sm:px-6 md:pt-36">
      {card ? (
        <GiftCardExperience card={card} locale={locale} privacyHref="/privacy" />
      ) : (
        <div className="mx-auto max-w-xl rounded-2xl border border-brand-border bg-white p-6 text-center">
          <h1 className="text-xl font-semibold text-brand-ink">{t.card.notFound.title}</h1>
          <p className="mt-2 text-brand-text">{t.card.notFound.text}</p>
        </div>
      )}
      <LocaleLink className="mx-auto text-sm text-brand-text underline underline-offset-2" href={`/${GIFT_SEGMENT}`}>
        {t.card.back}
      </LocaleLink>
    </main>
  );
}
