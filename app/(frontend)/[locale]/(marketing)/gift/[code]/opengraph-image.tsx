import { DEFAULT_METADATA } from '@/lib/constants';
import { SHARE_IMAGE_CONTENT_TYPE, SHARE_IMAGE_SIZE } from '@/features/share-image';
import { renderGiftShareImage } from '@/features/gift/server';

export const alt = DEFAULT_METADATA.SITE_NAME;
export const size = SHARE_IMAGE_SIZE;
export const contentType = SHARE_IMAGE_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ locale: string; code: string }> }) {
  const { locale, code } = await params;
  return renderGiftShareImage(locale, decodeURIComponent(code));
}
