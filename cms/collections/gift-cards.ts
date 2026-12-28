import type { CollectionConfig } from 'payload';
import { GIFT_CARD_STATUSES, GIFT_EVENTS, GIFT_PLANS, GIFT_SCHEDULES } from '../../features/gift/constants';
import { DEFAULT_METADATA } from '../../lib/constants';
import { authenticated } from '../access';
import { recordGiftCardHistory } from '../hooks/gift-cards';

/**
 * A gift card. Created by its edition with a code and a service credit frozen
 * at creation; the server fills its history. Editors write whom the card is
 * for and who offers it before printing; the holder's details come from the
 * activation form.
 */
export const GiftCards: CollectionConfig = {
  slug: 'gift-cards',
  labels: { singular: 'Gift card', plural: 'Gift cards' },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'edition', 'number', 'plan', 'value_usd', 'status', 'recipient_name'],
    group: 'Gifts',
    listSearchableFields: ['code', 'recipient_name', 'offered_by'],
  },
  defaultSort: 'number',
  access: { read: authenticated, create: authenticated, update: authenticated, delete: authenticated },
  hooks: { beforeChange: [recordGiftCardHistory] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'code', type: 'text', unique: true, index: true, admin: { readOnly: true } },
        { name: 'edition', type: 'relationship', relationTo: 'gift-editions', required: true, admin: { readOnly: true } },
        { name: 'number', type: 'number', required: true, admin: { readOnly: true } },
      ],
    },
    {
      name: 'actions',
      type: 'ui',
      admin: { components: { Field: '@/cms/components/gift-card-actions#GiftCardActions' } },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'recipient_name',
          type: 'text',
          admin: { description: 'Printed on the card: "For Maxime". Setting it marks the card handed over.' },
        },
        {
          name: 'offered_by',
          type: 'text',
          defaultValue: DEFAULT_METADATA.SITE_NAME,
          admin: { description: 'Printed on the card: "offered by …".' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'plan', type: 'select', required: true, options: [...GIFT_PLANS], admin: { readOnly: true } },
        { name: 'schedule', type: 'select', required: true, options: [...GIFT_SCHEDULES], admin: { readOnly: true } },
        { name: 'days', type: 'number', required: true, admin: { readOnly: true } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'plan_name',
          type: 'text',
          localized: true,
          admin: { readOnly: true, description: 'Plan name on the site when the card was created.' },
        },
        {
          name: 'value_usd',
          type: 'number',
          required: true,
          admin: { readOnly: true, description: 'Service credit: monthly price × days / 30, frozen at creation.' },
        },
        { name: 'status', type: 'select', required: true, options: [...GIFT_CARD_STATUSES], defaultValue: 'available' },
      ],
    },
    {
      name: 'claim',
      type: 'group',
      admin: { description: 'Filled in by the holder when activating the card.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text' },
            { name: 'company', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'email', type: 'email' },
            { name: 'phone', type: 'text' },
          ],
        },
        { name: 'given_by', type: 'text', admin: { description: 'Who gave the card to the holder.' } },
        { name: 'project', type: 'textarea' },
        {
          type: 'row',
          fields: [
            { name: 'claimed_at', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
            { name: 'expires_at', type: 'date', admin: { description: 'Last day to start the project.' } },
          ],
        },
      ],
    },
    { name: 'notes', type: 'textarea', admin: { description: 'Internal notes, never shown to the holder.' } },
    {
      name: 'history',
      type: 'array',
      admin: { readOnly: true, initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'at', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
            { name: 'event', type: 'select', required: true, options: [...GIFT_EVENTS] },
            { name: 'by', type: 'text' },
          ],
        },
        { name: 'detail', type: 'text' },
      ],
    },
  ],
};
