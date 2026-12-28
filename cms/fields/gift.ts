import type { Field } from 'payload';
import { GIFT_COUNTRIES, GIFT_MAX_DAYS, GIFT_PLANS, GIFT_SCHEDULES, GIFT_THEMES } from '../../features/gift/constants';

/** How many cards of each kind an edition gives. Default: one month each, 2 Starter and 1 Popular. */
export const giftAllocationField: Field = {
  name: 'allocation',
  type: 'array',
  required: true,
  minRows: 1,
  admin: { description: 'Cards of the edition. Raising a count adds cards; lowering it removes none.' },
  defaultValue: [
    { plan: 'starter', schedule: 'full_time', days: 30, count: 2 },
    { plan: 'popular', schedule: 'full_time', days: 30, count: 1 },
  ],
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'plan', type: 'select', required: true, options: [...GIFT_PLANS] },
        { name: 'schedule', type: 'select', required: true, options: [...GIFT_SCHEDULES] },
        {
          name: 'days',
          type: 'number',
          required: true,
          min: 5,
          max: GIFT_MAX_DAYS,
          admin: { description: '30 days = one month of the plan.' },
        },
        { name: 'count', type: 'number', required: true, min: 1, max: 20 },
      ],
    },
  ],
};

export const giftThemeField: Field = {
  name: 'theme',
  type: 'select',
  required: true,
  options: [...GIFT_THEMES],
  defaultValue: 'classic',
  admin: { description: 'Decor and animation of the page and of the cards.' },
};

export const giftCountryField: Field = {
  name: 'country',
  type: 'select',
  options: [...GIFT_COUNTRIES],
  admin: { description: 'Set for a national day: the cards are valid only for a company established there.' },
};

export const giftValidityField: Field = {
  name: 'validity_months',
  type: 'number',
  required: true,
  defaultValue: 6,
  min: 1,
  max: 24,
  admin: { description: 'Months the holder has to start the project once the card is activated.' },
};
