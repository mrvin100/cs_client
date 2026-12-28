'use client';

import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { normalizeGiftCode } from '../constants';
import type { GiftMessages } from '../messages';
import { giftCardPath } from '../paths';

interface CheckCardFormProps {
  locale: string;
  labels: GiftMessages['check'];
}

/** Opens the page of a card from the code printed on its back. */
export function CheckCardForm({ locale, labels }: Readonly<CheckCardFormProps>) {
  const router = useRouter();
  const id = useId();
  const [code, setCode] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (code.trim()) router.push(giftCardPath(normalizeGiftCode(code), locale));
  }

  return (
    <form className="flex flex-col gap-2 sm:flex-row sm:items-end" onSubmit={submit}>
      <div className="flex-1">
        <Label className="mb-1.5 block text-brand-text" htmlFor={id}>
          {labels.label}
        </Label>
        <Input
          autoCapitalize="characters"
          autoComplete="off"
          className="h-11 bg-white font-mono tracking-wider uppercase"
          id={id}
          onChange={(event) => setCode(event.target.value)}
          placeholder={labels.placeholder}
          required
          spellCheck={false}
          value={code}
        />
      </div>
      <Button className="h-11 bg-brand-ink text-white hover:bg-brand-dark" type="submit">
        {labels.submit}
      </Button>
    </form>
  );
}
