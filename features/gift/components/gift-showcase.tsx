import { BadgeCheck, Check, Minus, ScanLine, Sparkles } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { formatPrice } from '@/lib/utils';
import { formatGiftDate, type GiftMessages } from '../messages';
import { GIFT_PALETTES } from '../themes';
import type { PublicEdition } from '../types';
import { CheckCardForm } from './check-card-form';
import { GiftCardFace } from './gift-card-face';
import { GiftCardTilt } from './gift-card-tilt';
import { GiftCountdown } from './gift-countdown';
import { GiftStage } from './gift-stage';

interface GiftShowcaseProps {
  edition: PublicEdition | null;
  locale: string;
  messages: GiftMessages;
}

/** The two cards fanned behind the main one. */
const BEHIND = [
  'left-0 -translate-x-[38%] sm:-translate-x-[52%] -rotate-[9deg] scale-[0.78]',
  'right-0 translate-x-[38%] sm:translate-x-[52%] rotate-[9deg] scale-[0.78]',
];

const STEP_ICONS = [ScanLine, Sparkles, BadgeCheck];

/** The /gift page: the edition on show, alive in its decor, then how to open a card. */
export function GiftShowcase({ edition, locale, messages: t }: Readonly<GiftShowcaseProps>) {
  const theme = edition?.theme ?? 'classic';
  const palette = GIFT_PALETTES[theme];
  const cards = (edition?.kinds ?? []).flatMap((kind) => Array.from({ length: kind.count }, () => kind)).slice(0, 3);
  const [main, ...others] = cards;
  const country = edition?.country ? t.countries[edition.country] : null;

  const face = (kind: (typeof cards)[number], index: number, animated: boolean) =>
    edition && (
      <GiftCardFace
        animated={animated}
        className="shadow-[0_30px_60px_-24px_rgba(0,0,0,0.7)] ring-1 ring-white/10"
        country={edition.country}
        edition={t.card.edition(edition.name)}
        number={t.card.number(index + 1, edition.total)}
        theme={theme}
        themeLabel={kind.planName}
        title={t.card.giftCard}
      >
        {t.card.credit(formatPrice(kind.valueUsd, locale))}
      </GiftCardFace>
    );

  return (
    <main>
      <GiftStage theme={theme}>
        <div className="mx-auto flex max-w-[1060px] flex-col items-center gap-5 px-4 pt-28 pb-16 text-center sm:px-6 md:pt-36 md:pb-20">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span
              className="rounded-full border px-3 py-1 text-xs font-medium tracking-[0.2em] uppercase"
              style={{ borderColor: palette.accent, color: palette.accent }}
            >
              {edition?.name ?? t.badge}
            </span>
            {country && (
              <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: palette.accent, color: '#1B1814' }}>
                {country}
              </span>
            )}
          </div>

          <h1 className="max-w-3xl font-serif text-5xl leading-[1.05] text-balance sm:text-7xl">
            {edition ? t.heading(edition.total) : t.noEdition}
          </h1>
          {main && (
            <p className="text-lg sm:text-xl" style={{ color: palette.muted }}>
              {t.offer(t.card.duration(main.days))}
            </p>
          )}

          {edition?.eventDate && (
            <GiftCountdown
              className="mt-2"
              label={t.countdown.label(edition.name)}
              target={edition.eventDate}
              units={t.countdown.units}
            />
          )}

          {main && (
            <div className="relative mt-8 w-[min(78vw,440px)]">
              {others.map((kind, index) => (
                <div className={`absolute top-6 w-full opacity-90 ${BEHIND[index]}`} key={`behind-${index}`}>
                  <GiftCardTilt>{face(kind, index + 1, false)}</GiftCardTilt>
                </div>
              ))}
              <GiftCardTilt className="z-10" idle>
                {face(main, 0, true)}
              </GiftCardTilt>
            </div>
          )}

          {edition && (
            <p className="mt-6 text-base font-medium" style={{ color: palette.accent }}>
              {edition.upcoming ? t.upcoming(edition.name, formatGiftDate(edition.startsAt, locale)) : t.left(edition.free)}
            </p>
          )}
        </div>
      </GiftStage>

      <section className="mx-auto flex max-w-[760px] flex-col gap-10 px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-brand-ink">{t.check.title}</h2>
          <CheckCardForm labels={t.check} locale={locale} />
        </div>

        <ol aria-label={t.steps.title} className="grid grid-cols-3 gap-3">
          {t.steps.items.map((step, index) => {
            const Icon = STEP_ICONS[index] ?? Sparkles;
            return (
              <li className="flex flex-col items-center gap-2 text-center" key={step}>
                <span className="flex size-12 items-center justify-center rounded-full bg-brand-ink text-white">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="font-medium text-brand-dark">{step}</span>
              </li>
            );
          })}
        </ol>

        <Accordion collapsible type="single">
          <AccordionItem value="conditions">
            <AccordionTrigger className="text-base font-semibold text-brand-ink">{t.conditions}</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-5 text-brand-text">
              <div className="grid gap-5 sm:grid-cols-2">
                <List icon="check" items={t.covered.items} title={t.covered.title} />
                <List icon="minus" items={t.notCovered.items} title={t.notCovered.title} />
              </div>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {t.terms.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="text-xs italic">{t.terms.draft}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </main>
  );
}

function List({ title, items, icon }: Readonly<{ title: string; items: string[]; icon: 'check' | 'minus' }>) {
  const Icon = icon === 'check' ? Check : Minus;
  return (
    <div>
      <h3 className="mb-2 font-semibold text-brand-ink">{title}</h3>
      <ul className="space-y-1.5 text-sm">
        {items.map((item) => (
          <li className="flex gap-2" key={item}>
            <Icon aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${icon === 'check' ? 'text-emerald-700' : ''}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
