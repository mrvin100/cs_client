import { Check, Minus } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { formatGiftDate, type GiftMessages } from '../messages';
import { GIFT_PALETTES } from '../themes';
import type { PublicEdition } from '../types';
import { CheckCardForm } from './check-card-form';
import { GiftAnimation } from './gift-animation';
import { GiftCardFace } from './gift-card-face';
import { GiftCardTilt } from './gift-card-tilt';

interface GiftShowcaseProps {
  edition: PublicEdition | null;
  locale: string;
  messages: GiftMessages;
}

/** Slight fan of the cards of an edition, like cards spread on a table. */
const FAN = ['md:-rotate-6 md:translate-y-3', 'md:rotate-0 md:-translate-y-2 md:z-10', 'md:rotate-6 md:translate-y-3'];

/** The /gift page: the edition on show in its decor, its cards, then how a card works. */
export function GiftShowcase({ edition, locale, messages: t }: Readonly<GiftShowcaseProps>) {
  const theme = edition?.theme ?? 'classic';
  const palette = GIFT_PALETTES[theme];
  const cards = (edition?.kinds ?? []).flatMap((kind) => Array.from({ length: kind.count }, () => kind)).slice(0, 3);
  const country = edition?.country ? t.countries[edition.country] : null;

  return (
    <main>
      <section className="relative overflow-hidden" style={{ background: palette.surface, color: palette.ink }}>
        <GiftAnimation theme={theme} />
        <div className="relative mx-auto flex max-w-[1060px] flex-col items-center gap-6 px-4 pt-28 pb-16 text-center sm:px-6 md:pt-36">
          <span
            className="rounded-full border px-3 py-1 text-xs font-medium tracking-[0.2em] uppercase"
            style={{ borderColor: palette.accent, color: palette.accent }}
          >
            {edition ? t.themes[edition.theme] : t.badge}
          </span>
          <h1 className="max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">{t.heading}</h1>
          <p className="max-w-2xl text-base leading-7 sm:text-lg" style={{ color: palette.muted }}>
            {t.intro}
          </p>
          {edition ? (
            <div className="flex flex-col items-center gap-1 text-sm sm:text-base">
              <p className="font-medium">
                {t.card.edition(edition.name)}
                {country ? ` · ${t.countryOnly(country)}` : ''}
              </p>
              {edition.message && <p style={{ color: palette.muted }}>{edition.message}</p>}
              <p style={{ color: palette.accent }}>
                {edition.upcoming
                  ? t.upcoming(edition.name, formatGiftDate(edition.startsAt, locale))
                  : edition.free > 0
                    ? t.freeCards(edition.free, edition.total)
                    : t.allHandedOver}
              </p>
            </div>
          ) : (
            <p style={{ color: palette.muted }}>{t.noEdition}</p>
          )}

          {cards.length > 0 && edition && (
            <div className="mt-6 grid w-full max-w-5xl gap-6 sm:grid-cols-2 md:grid-cols-3 md:gap-5">
              {cards.map((kind, index) => (
                <GiftCardTilt className={FAN[index] ?? ''} key={`${kind.plan}-${kind.days}-${index}`}>
                  <GiftCardFace
                    animated
                    className="shadow-[0_24px_50px_-20px_rgba(0,0,0,0.55)] ring-1 ring-white/10"
                    country={edition.country}
                    edition={t.card.edition(edition.name)}
                    number={t.card.number(index + 1, edition.total)}
                    theme={theme}
                    themeLabel={kind.planName}
                    title={t.card.giftCard}
                  >
                    {t.card.credit(formatPrice(kind.valueUsd, locale))}
                  </GiftCardFace>
                </GiftCardTilt>
              ))}
            </div>
          )}

          {edition && edition.kinds.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1 text-sm" style={{ color: palette.muted }}>
              {edition.kinds.map((kind) => (
                <li key={`${kind.plan}-${kind.schedule}-${kind.days}`}>
                  {t.kind(
                    kind.count,
                    kind.planName,
                    `${t.card.schedules[kind.schedule]} · ${t.card.duration(kind.days)}`,
                    t.card.credit(formatPrice(kind.valueUsd, locale)),
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mx-auto flex max-w-[1060px] flex-col gap-12 px-4 py-16 sm:px-6">
        <div className="mx-auto w-full max-w-xl rounded-2xl border border-brand-border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-brand-ink">{t.check.title}</h2>
          <p className="mt-1 mb-4 text-brand-text">{t.check.text}</p>
          <CheckCardForm labels={t.check} locale={locale} />
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.steps.items.map((step, index) => (
            <li className="rounded-2xl border border-brand-border bg-white p-5" key={step}>
              <span className="font-serif text-3xl text-brand-ink">{index + 1}</span>
              <p className="mt-2 text-brand-dark">{step}</p>
            </li>
          ))}
        </ol>

        <div className="grid gap-6 md:grid-cols-2">
          <List icon="check" items={t.covered.items} title={t.covered.title} />
          <List icon="minus" items={t.notCovered.items} title={t.notCovered.title} />
        </div>

        <div className="rounded-2xl border border-brand-border bg-brand-surface-raised p-6">
          <h2 className="text-lg font-semibold text-brand-ink">{t.terms.title}</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-brand-text">
            {t.terms.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-brand-text italic">{t.terms.draft}</p>
        </div>
      </section>
    </main>
  );
}

function List({ title, items, icon }: Readonly<{ title: string; items: string[]; icon: 'check' | 'minus' }>) {
  const Icon = icon === 'check' ? Check : Minus;
  return (
    <div className="rounded-2xl border border-brand-border bg-white p-6">
      <h2 className="text-lg font-semibold text-brand-ink">{title}</h2>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li className="flex gap-2 text-brand-text" key={item}>
            <Icon aria-hidden="true" className={`mt-1 size-4 shrink-0 ${icon === 'check' ? 'text-emerald-700' : 'text-brand-text'}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
