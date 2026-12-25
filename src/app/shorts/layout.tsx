import { ViewTransition, type ReactNode } from 'react';
import { Shorts } from '../../ecrans/comprendre';

/** The player sits in the layout, not in the page: it stays mounted (sound, scroll lock) from one short to the next. */
export default function ShortsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ViewTransition enter="page-entre" exit="page-sort" default="none">
        <Shorts />
      </ViewTransition>
      {children}
    </>
  );
}
