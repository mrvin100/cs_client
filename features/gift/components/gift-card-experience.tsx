'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm, type FieldErrors } from 'react-hook-form';
import { LocaleLink } from '@/components/locale-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useBooking } from '@/features/booking';
import { formatPrice } from '@/lib/utils';
import { trpc } from '@/trpc/client';
import { formatGiftDate, getGiftMessages, type GiftMessages } from '../messages';
import { GIFT_PALETTES } from '../themes';
import { claimSchema, type ClaimInput, type PublicCard } from '../types';
import { GiftCardFace } from './gift-card-face';
import { GiftCardTilt } from './gift-card-tilt';
import { GiftStage } from './gift-stage';
import { ScratchReveal } from './scratch-reveal';

interface GiftCardExperienceProps {
  card: PublicCard;
  locale: string;
  privacyHref: string;
}

type TextField = Exclude<keyof ClaimInput, 'acceptTerms' | 'code' | 'establishedInCountry'>;

/** The holder's view of a card: reveal what it gives, then activate it. */
export function GiftCardExperience({ card, locale, privacyHref }: Readonly<GiftCardExperienceProps>) {
  // Messages hold functions, which cannot cross from the server: they are read here.
  const messages = getGiftMessages(locale);
  const [current, setCurrent] = useState(card);
  const [revealed, setRevealed] = useState(card.state !== 'open');
  const [claimedBy, setClaimedBy] = useState<string | null>(null);
  const { edition } = current;
  const palette = GIFT_PALETTES[edition.theme];
  const t = messages.card;

  const credit = t.credit(formatPrice(current.valueUsd, locale));
  const terms = `${current.planName} · ${t.schedules[current.schedule]} · ${t.duration(current.days)}`;
  const country = edition.country ? messages.countries[edition.country] : null;
  const details = (
    <div className="rounded-2xl border border-brand-border bg-white p-6 text-center shadow-sm">
      <p className="font-serif text-5xl text-brand-ink">{formatPrice(current.valueUsd, locale)}</p>
      <p className="mt-1 text-sm font-medium tracking-wide text-brand-text uppercase">{t.creditLabel}</p>
      <p className="mt-3 font-medium text-brand-dark">{terms}</p>
      {country && <p className="mt-2 text-sm font-medium text-brand-dark">{messages.countryOnly(country)}</p>}
      <p className="mt-3 text-sm text-brand-text">
        {t.claimBefore(formatGiftDate(edition.claimUntil, locale))}, {t.validity(edition.validityMonths)}.
      </p>
    </div>
  );

  return (
    <>
      <GiftStage theme={edition.theme}>
        <div className="mx-auto flex max-w-xl flex-col items-center gap-6 px-4 pt-28 pb-14 text-center sm:px-6 md:pt-36">
          <p className="font-serif text-3xl leading-tight text-balance sm:text-4xl">{t.greeting(current.offeredBy, current.recipient)}</p>
          <GiftCardTilt className="w-full" idle>
            <GiftCardFace
              animated
              className="shadow-[0_30px_60px_-24px_rgba(0,0,0,0.7)] ring-1 ring-white/10"
              country={edition.country}
              dedication={current.recipient ? t.dedication(current.recipient, current.offeredBy) : null}
              edition={t.edition(edition.name)}
              number={t.number(current.number, edition.total)}
              theme={edition.theme}
              themeLabel={messages.themes[edition.theme]}
              title={t.giftCard}
            >
              {revealed ? credit : null}
            </GiftCardFace>
          </GiftCardTilt>
        </div>
      </GiftStage>

      <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-10 sm:px-6">
      {current.state === 'open' ? (
        <ScratchReveal
          className="rounded-2xl"
          foil={palette.accent}
          hint={t.scratchHint}
          onReveal={() => setRevealed(true)}
          revealLabel={t.reveal}
        >
          {details}
        </ScratchReveal>
      ) : (
        details
      )}

      {claimedBy ? (
        <Success card={current} company={claimedBy} locale={locale} messages={messages} />
      ) : current.state === 'claimed' ? (
        <Notice text={t.claimed.text} title={t.claimed.title} />
      ) : current.state === 'closed' ? (
        <Notice text={t.closed.text} title={t.closed.title} />
      ) : (
        revealed && (
          <ClaimForm
            code={current.code}
            country={country}
            locale={locale}
            messages={messages}
            onClaimed={(claimed, company) => {
              setCurrent(claimed);
              setClaimedBy(company);
            }}
            privacyHref={privacyHref}
          />
        )
      )}
      </div>
    </>
  );
}

function Notice({ title, text }: Readonly<{ title: string; text: string }>) {
  return (
    <div className="rounded-2xl border border-brand-border bg-brand-surface-raised p-6">
      <h2 className="text-lg font-semibold text-brand-ink">{title}</h2>
      <p className="mt-1 text-brand-text">{text}</p>
    </div>
  );
}

interface SuccessProps {
  card: PublicCard;
  company: string;
  locale: string;
  messages: GiftMessages;
}

function Success({ card, company, locale, messages }: Readonly<SuccessProps>) {
  const { openBooking } = useBooking();
  return (
    <div className="rounded-2xl border border-brand-border bg-white p-6" role="status">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-ink">
        <CheckCircle2 aria-hidden="true" className="size-5 text-emerald-700" />
        {messages.success.title}
      </h2>
      <p className="mt-2 text-brand-text">{messages.success.text(company, formatGiftDate(card.expiresAt ?? '', locale))}</p>
      <Button className="mt-4 bg-brand-ink text-white hover:bg-brand-dark" onClick={() => openBooking()} type="button">
        <CalendarDays aria-hidden="true" />
        {messages.success.book}
      </Button>
    </div>
  );
}

interface ClaimFormProps {
  code: string;
  /** Country the company must be established in, when the edition is national. */
  country: string | null;
  locale: string;
  messages: GiftMessages;
  privacyHref: string;
  onClaimed: (card: PublicCard, company: string) => void;
}

function errorText(field: keyof ClaimInput, errors: FieldErrors<ClaimInput>, labels: GiftMessages['form']['errors']) {
  const error = errors[field];
  if (!error) return null;
  if (field === 'acceptTerms') return labels.terms;
  if (field === 'project') return labels.project;
  if (field === 'email' && error.type !== 'too_small') return labels.email;
  return labels.required;
}

function ClaimForm({ code, country, locale, messages, privacyHref, onClaimed }: Readonly<ClaimFormProps>) {
  const f = messages.form;
  const [failed, setFailed] = useState<string | null>(null);
  const schema = country
    ? claimSchema.refine((values) => values.establishedInCountry === true, { path: ['establishedInCountry'] })
    : claimSchema;
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ClaimInput>({
    resolver: zodResolver(schema),
    defaultValues: { code, name: '', company: '', email: '', phone: '', givenBy: '', project: '' },
  });
  const claim = trpc.gift.claim.useMutation();

  async function submit(values: ClaimInput) {
    setFailed(null);
    try {
      const result = await claim.mutateAsync({ ...values, locale });
      if (result.ok) onClaimed(result.card, values.company);
      else if (result.reason === 'claimed') setFailed(messages.card.claimed.title);
      else if (result.reason === 'closed') setFailed(messages.card.closed.title);
      else if (result.reason === 'country' && country) setFailed(f.errors.country(country));
      else setFailed(messages.card.notFound.title);
    } catch {
      setFailed(f.errors.failed);
    }
  }

  const field = (name: TextField, label: string, props: React.ComponentProps<typeof Input> = {}, hint?: string) => {
    const error = errorText(name, errors, f.errors);
    const id = `gift-${name}`;
    return (
      <div>
        <Label className="mb-1.5 block text-brand-dark" htmlFor={id}>
          {label}
        </Label>
        {name === 'project' ? (
          <Textarea aria-describedby={`${id}-hint`} aria-invalid={Boolean(error)} className="min-h-28 bg-white" id={id} {...register(name)} />
        ) : (
          <Input aria-invalid={Boolean(error)} className="h-11 bg-white" id={id} {...props} {...register(name)} />
        )}
        {hint && (
          <p className="mt-1 text-xs text-brand-text" id={`${id}-hint`}>
            {hint}
          </p>
        )}
        {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
      </div>
    );
  };

  return (
    <form className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6" noValidate onSubmit={handleSubmit(submit)}>
      <h2 className="text-lg font-semibold text-brand-ink">{f.title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {field('name', f.name, { autoComplete: 'name' })}
        {field('company', f.company, { autoComplete: 'organization' })}
        {field('email', f.email, { autoComplete: 'email', type: 'email', inputMode: 'email' })}
        {field('phone', f.phone, { autoComplete: 'tel', type: 'tel', inputMode: 'tel' })}
      </div>
      {field('givenBy', f.givenBy, { placeholder: f.givenByHint })}
      {field('project', f.project, {}, f.projectHint)}
      {country && (
        <div>
          <div className="flex items-center gap-2">
            <Controller
              control={control}
              name="establishedInCountry"
              render={({ field: established }) => (
                <Checkbox
                  aria-invalid={Boolean(errors.establishedInCountry)}
                  checked={established.value === true}
                  id="gift-country"
                  onBlur={established.onBlur}
                  onCheckedChange={(checked) => established.onChange(checked === true)}
                />
              )}
            />
            <Label className="text-brand-dark" htmlFor="gift-country">
              {f.establishedIn(country)}
            </Label>
          </div>
          {errors.establishedInCountry && <p className="mt-1 text-sm text-red-700">{f.errors.country(country)}</p>}
        </div>
      )}
      <div>
        <div className="flex items-center gap-2">
          <Controller
            control={control}
            name="acceptTerms"
            render={({ field: terms }) => (
              <Checkbox
                aria-invalid={Boolean(errors.acceptTerms)}
                checked={terms.value === true}
                id="gift-terms"
                onBlur={terms.onBlur}
                onCheckedChange={(checked) => terms.onChange(checked === true)}
              />
            )}
          />
          <Label className="text-brand-dark" htmlFor="gift-terms">
            {f.acceptTerms}
          </Label>
        </div>
        {errors.acceptTerms && <p className="mt-1 text-sm text-red-700">{f.errors.terms}</p>}
      </div>
      {failed && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {failed}
        </p>
      )}
      <Button className="h-11 bg-brand-ink text-white hover:bg-brand-dark" disabled={claim.isPending} type="submit">
        {claim.isPending ? f.submitting : f.submit}
      </Button>
      <p className="text-xs text-brand-text">
        {f.privacy}{' '}
        <LocaleLink className="underline underline-offset-2" href={privacyHref}>
          {f.privacyLink}
        </LocaleLink>
      </p>
    </form>
  );
}
