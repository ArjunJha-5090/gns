'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

/** Renders the public site chrome everywhere except the /admin panel. */
export default function Chrome({ before, after, children }: { before: ReactNode; after: ReactNode; children: ReactNode }) {
  const path = usePathname() ?? '';
  if (path.startsWith('/admin')) return <main id="main">{children}</main>;
  return (
    <>
      {before}
      <main id="main">{children}</main>
      {after}
    </>
  );
}
