'use client';

import { useFormFields } from '@payloadcms/ui';
import { LOCALES } from '@/lib/constants';
import { GIFT_PRINT_FORMATS, giftCardPath, giftPrintPath } from '@/features/gift/paths';

/** On a card: print it (each language) and open the page its QR code leads to. */
export function GiftCardActions() {
  const code = useFormFields(([fields]) => fields.code?.value) as string | undefined;
  if (!code) return null;

  const link = { marginRight: 'calc(var(--base) * 1.5)', textDecoration: 'underline' };
  return (
    <div style={{ marginBottom: 'var(--base)' }}>
      {GIFT_PRINT_FORMATS.flatMap((format) =>
        LOCALES.map((locale) => (
          <a key={`${format}-${locale}`} href={giftPrintPath(code, locale, format)} rel="noreferrer" style={link} target="_blank">
            Print {format === 'card' ? '85 × 55' : 'DL'} ({locale.toUpperCase()})
          </a>
        )),
      )}
      <a href={giftCardPath(code, LOCALES[0])} rel="noreferrer" style={link} target="_blank">
        Open the holder&apos;s page
      </a>
    </div>
  );
}
