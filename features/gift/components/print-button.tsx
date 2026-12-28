'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PrintButton({ label }: Readonly<{ label: string }>) {
  return (
    <Button className="bg-brand-ink text-white hover:bg-brand-dark" onClick={() => window.print()} type="button">
      <Printer aria-hidden="true" />
      {label}
    </Button>
  );
}
