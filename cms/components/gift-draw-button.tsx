'use client';

import { Button, toast, useDocumentInfo } from '@payloadcms/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** On an edition: opens a random card that nobody holds yet. */
export function GiftDrawButton() {
  const { id } = useDocumentInfo();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  if (!id) return null;

  async function draw() {
    setBusy(true);
    try {
      const response = await fetch(`/api/gift-editions/${id}/draw`, { credentials: 'include' });
      const body = (await response.json()) as { id?: number; number?: number; error?: string };
      if (!response.ok || !body.id) throw new Error(body.error ?? 'No card drawn.');
      toast.success(`Card no. ${body.number} drawn.`);
      router.push(`/admin/collections/gift-cards/${body.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No card drawn.');
      setBusy(false);
    }
  }

  return (
    <div style={{ marginBottom: 'var(--base)' }}>
      <Button buttonStyle="secondary" disabled={busy} onClick={draw} size="medium">
        Draw a random free card
      </Button>
    </div>
  );
}
