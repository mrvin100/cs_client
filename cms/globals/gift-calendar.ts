import type { GlobalConfig } from 'payload';
import { authenticated } from '../access';
import { giftAllocationField, giftCountryField, giftThemeField, giftValidityField } from '../fields/gift';

/**
 * The occasions that come back every year. Ahead of each one, the admin
 * dashboard creates the edition of the year as a draft, with its cards; an
 * editor publishes it.
 */
export const GiftCalendar: GlobalConfig = {
  slug: 'gift-calendar',
  label: 'Gift calendar',
  admin: { group: 'Gifts' },
  access: { read: authenticated, update: authenticated },
  fields: [
    {
      name: 'occasions',
      type: 'array',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'key', type: 'text', required: true, admin: { description: 'Stable id, e.g. christmas.' } },
            { name: 'name', type: 'text', required: true, localized: true, admin: { description: 'The year is added.' } },
            { name: 'enabled', type: 'checkbox', defaultValue: true },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'month', type: 'number', required: true, min: 1, max: 12 },
            { name: 'day', type: 'number', required: true, min: 1, max: 31 },
            giftThemeField,
            giftCountryField,
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Defaults of a new edition',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'lead_days',
              type: 'number',
              required: true,
              defaultValue: 7,
              min: 1,
              max: 60,
              admin: { description: 'Days before the occasion the draft is created and the page shows it.' },
            },
            {
              name: 'show_days_after',
              type: 'number',
              required: true,
              defaultValue: 1,
              min: 0,
              max: 60,
              admin: { description: 'Days after the occasion the page still shows it.' },
            },
            {
              name: 'claim_days_after',
              type: 'number',
              required: true,
              defaultValue: 90,
              min: 1,
              max: 365,
              admin: { description: 'Days after the occasion a card can still be activated; then it is void.' },
            },
          ],
        },
        giftValidityField,
        giftAllocationField,
      ],
    },
  ],
};
