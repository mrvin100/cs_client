/** Addresses of the gift pages, shared by the site, the admin and the printed QR code. */

export const GIFT_SEGMENT = 'gift';

/** Print pages live outside the localized site: no navbar, a paper-sized layout. */
export const PRINT_PREFIX = '/print/';

export const giftPagePath = (locale: string) => `/${locale}/${GIFT_SEGMENT}`;

export const giftCardPath = (code: string, locale: string) => `${giftPagePath(locale)}/${encodeURIComponent(code)}`;

/** Printed sizes: a business card, or a third of an A4 sheet that fits a DL envelope. */
export const GIFT_PRINT_FORMATS = ['card', 'dl'] as const;
export type GiftPrintFormat = (typeof GIFT_PRINT_FORMATS)[number];

export const giftPrintPath = (code: string, locale: string, format: GiftPrintFormat = 'card') =>
  `${PRINT_PREFIX}${GIFT_SEGMENT}/${encodeURIComponent(code)}?lang=${locale}&format=${format}`;
