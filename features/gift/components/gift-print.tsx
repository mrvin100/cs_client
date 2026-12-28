import { DEFAULT_METADATA } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { formatGiftDate, type GiftMessages } from '../messages';
import { giftPrintPath, GIFT_PRINT_FORMATS, type GiftPrintFormat } from '../paths';
import { GIFT_PALETTES } from '../themes';
import type { PublicCard } from '../types';
import { GiftCardFace } from './gift-card-face';
import { GiftDecor } from './gift-decor';
import { PrintButton } from './print-button';

interface GiftPrintProps {
  card: PublicCard;
  format: GiftPrintFormat;
  locale: string;
  messages: GiftMessages;
  /** The QR code, as an SVG document, that opens the card's page. */
  qrSvg: string;
  /** Where to type the code by hand, e.g. mrvin100.de/gift. */
  manualUrl: string;
}

const SIZES: Record<GiftPrintFormat, { width: string; height: string }> = {
  card: { width: '85mm', height: '55mm' },
  dl: { width: '210mm', height: '99mm' },
};

/**
 * The printable card, front then back, at its real size. The toolbar shows on
 * screen only; each face is one printed page.
 */
export function GiftPrint({ card, format, locale, messages, qrSvg, manualUrl }: Readonly<GiftPrintProps>) {
  const t = messages.card;
  const p = messages.print;
  const { edition } = card;
  const palette = GIFT_PALETTES[edition.theme];
  const size = SIZES[format];
  const dedication = card.recipient ? t.dedication(card.recipient, card.offeredBy) : null;
  const country = edition.country ? messages.countryOnly(messages.countries[edition.country]) : null;
  const page = 'gift-print-page relative overflow-hidden break-after-page last:break-after-auto bg-white shadow-lg print:shadow-none';

  const qr = (
    <div className="flex flex-col items-center gap-[1.5mm]">
      {/* Scratch-off sticker area: the sticker goes over this square. */}
      <div
        aria-label={p.scan}
        className="rounded-[1.5mm] border border-dashed p-[1.5mm]"
        dangerouslySetInnerHTML={{ __html: qrSvg }}
        role="img"
        style={{ borderColor: palette.accent, width: format === 'card' ? '30mm' : '42mm' }}
      />
      <p className={cn('text-center font-mono whitespace-nowrap', format === 'card' ? 'text-[2.1mm]' : 'text-[2.8mm] tracking-wider')}>{card.code}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-200 py-8 print:bg-white print:py-0" lang={locale}>
      <style>{`@page { size: ${size.width} ${size.height}; margin: 0; } .gift-print-page { width: ${size.width}; height: ${size.height}; }`}</style>

      <div className="mx-auto mb-8 flex max-w-3xl flex-col gap-3 rounded-xl bg-white p-5 print:hidden">
        <h1 className="text-lg font-semibold text-brand-ink">
          {p.title} · {card.code}
        </h1>
        <p className="text-sm text-brand-text">
          {p.intro} {p.howTo[format]}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {GIFT_PRINT_FORMATS.map((option) => (
            <a
              className={cn(
                'rounded-md border px-3 py-1.5 text-sm',
                option === format ? 'border-brand-ink bg-brand-ink text-white' : 'border-brand-border text-brand-dark',
              )}
              href={giftPrintPath(card.code, locale, option)}
              key={option}
            >
              {p.formats[option]}
            </a>
          ))}
          <span className="ml-auto">
            <PrintButton label={p.printButton} />
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-6 print:gap-0">
        {/* Front */}
        {format === 'card' ? (
          <div className={page}>
            <GiftCardFace
              className="rounded-none"
              country={edition.country}
              dedication={dedication}
              edition={t.edition(edition.name)}
              number={t.number(card.number, edition.total)}
              theme={edition.theme}
              themeLabel={messages.themes[edition.theme]}
              title={t.giftCard}
            />
          </div>
        ) : (
          <div className={page} style={{ background: palette.surface, color: palette.ink }}>
            <GiftDecor className="absolute inset-0 h-full w-full" theme={edition.theme} />
            <div className="relative flex h-full flex-col justify-between p-[10mm]">
              <div className="flex items-start justify-between">
                <span className="text-[6mm] font-bold tracking-tight">{DEFAULT_METADATA.SITE_NAME}</span>
                <span
                  className="rounded-full border px-[3mm] py-[1mm] text-[3mm] font-medium tracking-wide uppercase"
                  style={{ borderColor: palette.accent, color: palette.accent }}
                >
                  {messages.themes[edition.theme]}
                </span>
              </div>
              <div>
                <p className="font-serif text-[15mm] leading-none">{t.giftCard}</p>
                {dedication && <p className="mt-[3mm] text-[5mm] font-medium">{dedication}</p>}
                <p className="mt-[1.5mm] text-[3.6mm]" style={{ color: palette.muted }}>
                  {t.edition(edition.name)}
                  {country ? ` · ${country}` : ''}
                </p>
              </div>
              <div className="flex items-end justify-between text-[3.4mm]">
                <span style={{ color: palette.muted }}>{edition.message}</span>
                <span className="font-semibold tracking-wider tabular-nums" style={{ color: palette.accent }}>
                  {t.number(card.number, edition.total)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Back */}
        <div className={page} style={{ background: '#FBFAF9', color: '#37322F' }}>
          {format === 'card' ? (
            <div className="flex h-full items-center gap-[4mm] p-[5mm]">
              {qr}
              <div className="flex min-w-0 flex-col gap-[1.5mm] text-[2.8mm] leading-snug">
                <p className="text-[3.4mm] font-semibold">{p.scan}</p>
                <p>
                  {p.orEnter} <span className="font-medium">{manualUrl}</span>
                </p>
                <p>{t.claimBefore(formatGiftDate(edition.claimUntil, locale))}</p>
                {country && <p className="font-medium">{country}</p>}
                <p className="mt-auto font-bold">{DEFAULT_METADATA.SITE_NAME}</p>
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center gap-[10mm] p-[10mm]">
              {qr}
              <div className="flex flex-col gap-[2.5mm] text-[3.6mm] leading-snug">
                <p className="font-serif text-[8mm] leading-none">{p.scan}</p>
                <p>
                  {p.orEnter} <span className="font-medium">{manualUrl}</span>
                </p>
                <ul className="list-disc space-y-[0.8mm] pl-[4mm] text-[3mm]">
                  {messages.steps.items.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
                {country && <p className="font-medium">{country}</p>}
                <p className="text-[2.6mm] opacity-70">{messages.terms.items[0]}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
