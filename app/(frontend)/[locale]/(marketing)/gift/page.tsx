import type { Metadata } from 'next';
import { GIFT_SEGMENT, GiftShowcase, getGiftMessages } from '@/features/gift';
import { JsonLd } from '@/components/seo/json-ld';
import { buildWebPageJsonLd, generateMetadataObject } from '@/lib/metadata';
import { getCaller } from '@/trpc/server';

/** The remaining cards change when one is activated: the page is rebuilt every few minutes. */
export const revalidate = 300;

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = getGiftMessages(locale);
  return generateMetadataObject(null, { title: t.seoTitle, description: t.seoDescription }, { locale, slug: GIFT_SEGMENT });
}

export default async function GiftPage({ params }: Readonly<PageProps>) {
  const { locale } = await params;
  const t = getGiftMessages(locale);
  const caller = await getCaller();
  const edition = await caller.gift.edition({ locale }).catch((error: unknown) => {
    console.error('[gift] Failed to load the edition:', error instanceof Error ? error.message : error);
    return null;
  });

  return (
    <>
      <JsonLd data={buildWebPageJsonLd({ locale, slug: GIFT_SEGMENT, title: t.seoTitle, description: t.seoDescription })} />
      <GiftShowcase edition={edition} locale={locale} messages={t} />
    </>
  );
}
