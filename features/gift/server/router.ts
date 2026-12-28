import { z } from 'zod';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/constants';
import { createTRPCRouter, publicProcedure } from '@/trpc/init';
import { claimSchema } from '../types';
import { claimGiftCard, getPublicCard, getShowcaseEdition } from './gifts';

const localeInput = z
  .string()
  .optional()
  .transform((value): Locale => (value && isLocale(value) ? value : DEFAULT_LOCALE));

export const giftRouter = createTRPCRouter({
  edition: publicProcedure
    .input(z.object({ locale: localeInput }))
    .query(({ input }) => getShowcaseEdition(input.locale)),

  card: publicProcedure
    .input(z.object({ code: z.string().max(40), locale: localeInput }))
    .query(({ input }) => getPublicCard(input.code, input.locale)),

  claim: publicProcedure
    .input(claimSchema.extend({ locale: localeInput }))
    .mutation(({ input: { locale, ...claim } }) => claimGiftCard(claim, locale)),
});
