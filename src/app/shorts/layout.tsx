import type { ReactNode } from 'react';
import { Shorts } from '../../ecrans/shorts';

/** The player sits in the layout, not in the page: it stays mounted from one short to the next. */
export default function ShortsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Shorts />
      {children}
    </>
  );
}
