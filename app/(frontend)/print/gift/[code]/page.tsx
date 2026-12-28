import config from '@payload-config';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import QRCode from 'qrcode';
import { GIFT_PRINT_FORMATS, GIFT_SEGMENT, GiftPrint, getGiftMessages, giftCardPath, giftPrintPath, type GiftPrintFormat } from '@/features/gift';
import { getPublicCard } from '@/features/gift/server';
import { DEFAULT_LOCALE, isLocale } from '@/lib/constants';
import { absoluteUrl, SITE_URL } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Print', robots: { index: false, follow: false } };

interface PrintPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ lang?: string; format?: string }>;
}

/** Printable card, for signed-in editors only. */
export default async function GiftPrintPage({ params, searchParams }: Readonly<PrintPageProps>) {
  const [{ code: rawCode }, query] = await Promise.all([params, searchParams]);
  const code = decodeURIComponent(rawCode);
  const locale = query.lang && isLocale(query.lang) ? query.lang : DEFAULT_LOCALE;
  const format: GiftPrintFormat = GIFT_PRINT_FORMATS.find((f) => f === query.format) ?? 'card';

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user) redirect(`/admin/login?redirect=${encodeURIComponent(giftPrintPath(code, locale, format))}`);

  const messages = getGiftMessages(locale);
  const card = await getPublicCard(code, locale);
  if (!card) {
    return (
      <main className="mx-auto max-w-xl p-10 text-brand-dark" lang={locale}>
        <h1 className="text-xl font-semibold">{messages.card.notFound.title}</h1>
        <p className="mt-2">{messages.print.notPublished}</p>
      </main>
    );
  }

  const qrSvg = await QRCode.toString(absoluteUrl(giftCardPath(card.code, locale)), {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 0,
    color: { dark: '#1B1814', light: '#00000000' },
  });

  return (
    <GiftPrint
      card={card}
      format={format}
      locale={locale}
      manualUrl={`${new URL(SITE_URL).host}/${GIFT_SEGMENT}`}
      messages={messages}
      qrSvg={qrSvg}
    />
  );
}
