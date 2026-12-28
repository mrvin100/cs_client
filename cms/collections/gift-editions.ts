import type { CollectionConfig, Validate } from 'payload';
import { GIFT_EDITION_STATUSES, GIFT_VISIBILITIES } from '../../features/gift/constants';
import { authenticated } from '../access';
import { giftAllocationField, giftCountryField, giftThemeField, giftValidityField } from '../fields/gift';
import { createMissingGiftCards, drawGiftCard } from '../hooks/gift-cards';

const notBeforeStart: Validate<Date | string | null | undefined> = (value, { siblingData }) => {
  const start = (siblingData as { starts_at?: string }).starts_at;
  if (!value || !start) return true;
  return new Date(value) >= new Date(start) || 'Must be on or after the start date.';
};

/**
 * A gift card edition: an occasion of a year (Christmas 2026, Guinea 2027),
 * its dates, its decor and its cards. The calendar creates the yearly ones as
 * drafts; an editor can also create one by hand (a partner). Saving an
 * edition creates the cards it is missing; it never deletes one.
 */
export const GiftEditions: CollectionConfig = {
  slug: 'gift-editions',
  labels: { singular: 'Gift edition', plural: 'Gift editions' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'theme', 'country', 'starts_at', 'claim_until'],
    group: 'Gifts',
  },
  defaultSort: '-starts_at',
  access: { read: authenticated, create: authenticated, update: authenticated, delete: authenticated },
  hooks: { afterChange: [createMissingGiftCards] },
  endpoints: [{ path: '/:id/draw', method: 'get', handler: drawGiftCard }],
  fields: [
    { name: 'name', type: 'text', required: true, localized: true, admin: { description: 'e.g. Noël 2026' } },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          options: [...GIFT_EDITION_STATUSES],
          defaultValue: 'draft',
          admin: { description: 'Published: shown on /gift, cards printable and activable.' },
        },
        {
          name: 'visibility',
          type: 'select',
          required: true,
          options: [...GIFT_VISIBILITIES],
          defaultValue: 'public',
          admin: { description: 'Private editions (a partner) are not shown on /gift.' },
        },
        giftThemeField,
        giftCountryField,
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'occasion', type: 'text', admin: { readOnly: true, description: 'Calendar occasion, if any.' } },
        { name: 'year', type: 'number', admin: { readOnly: true } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'event_date',
          type: 'date',
          admin: { description: 'Day of the occasion: the page counts down to it.' },
        },
        {
          name: 'starts_at',
          type: 'date',
          required: true,
          admin: { description: 'The /gift page shows the edition from this day.' },
        },
        {
          name: 'ends_at',
          type: 'date',
          required: true,
          validate: notBeforeStart,
          admin: { description: 'Last day the /gift page shows the edition.' },
        },
        {
          name: 'claim_until',
          type: 'date',
          required: true,
          validate: notBeforeStart,
          admin: { description: 'Last day a card can be activated.' },
        },
      ],
    },
    giftValidityField,
    {
      name: 'message',
      type: 'textarea',
      localized: true,
      admin: { description: 'A short word for this edition, shown on the page.' },
    },
    giftAllocationField,
    {
      name: 'draw',
      type: 'ui',
      admin: { components: { Field: '@/cms/components/gift-draw-button#GiftDrawButton' } },
    },
    {
      name: 'cards',
      type: 'join',
      collection: 'gift-cards',
      on: 'edition',
      defaultLimit: 50,
      admin: { defaultColumns: ['number', 'code', 'plan', 'value_usd', 'status', 'recipient_name'] },
    },
  ],
};
