'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

// True only until the first page has mounted, so the wipe plays on
// navigations between pages but not on the initial load.
let firstLoad = true;

const panels = ['bg-navy', 'bg-blue', 'bg-purple', 'bg-pink', 'bg-yellow'];

/**
 * Remounts on every navigation: colour panels sweep up off the screen and the
 * new page rises in. Pure CSS animation (see .route-* in globals.css), so it
 * can never leave the page covered if scripts are slow.
 */
export default function Template({ children }: { children: ReactNode }) {
  const path = usePathname() ?? '';
  const [animate] = useState(() => !firstLoad && !path.startsWith('/admin'));
  useEffect(() => {
    firstLoad = false;
  }, []);

  return (
    <>
      {animate && (
        <div aria-hidden className="route-wipe pointer-events-none fixed inset-0 z-[200] flex">
          {panels.map((bg, k) => (
            <span key={bg} className={`h-full flex-1 ${bg}`} style={{ animationDelay: `${k * 55}ms` }} />
          ))}
        </div>
      )}
      <div className={animate ? 'route-enter' : undefined}>{children}</div>
    </>
  );
}
