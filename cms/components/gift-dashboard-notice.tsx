import type { ServerProps } from 'payload';
import { createUpcomingGiftEditions } from '../hooks/gift-calendar';

/**
 * Admin dashboard: prepares the editions of the coming occasions and lists the
 * drafts waiting to be published.
 */
export async function GiftDashboardNotice({ payload }: ServerProps) {
  await createUpcomingGiftEditions(payload);
  const { docs } = await payload.find({
    collection: 'gift-editions',
    where: { status: { equals: 'draft' } },
    depth: 0,
    limit: 10,
    sort: 'starts_at',
  });
  if (docs.length === 0) return null;

  return (
    <div
      style={{
        border: '1px solid var(--theme-warning-400)',
        background: 'var(--theme-warning-50)',
        borderRadius: 'var(--style-radius-m)',
        padding: 'var(--base)',
        marginBottom: 'calc(var(--base) * 1.5)',
      }}
    >
      <strong>Gift cards to publish</strong>
      <p style={{ margin: '0.25rem 0 0.5rem' }}>
        These editions are ready with their cards. Check them, write each card&apos;s recipient, then publish.
      </p>
      <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
        {docs.map((edition) => (
          <li key={edition.id}>
            <a href={`/admin/collections/gift-editions/${edition.id}`} style={{ textDecoration: 'underline' }}>
              {edition.name}
            </a>{' '}
            — from {new Date(edition.starts_at).toISOString().slice(0, 10)}
          </li>
        ))}
      </ul>
    </div>
  );
}
