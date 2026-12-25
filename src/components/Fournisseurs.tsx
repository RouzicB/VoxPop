'use client';
import type { ReactNode } from 'react';
import { StoreProvider } from '../state/store';
import { UIProvider } from '../state/ui';

export function Fournisseurs({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <UIProvider>{children}</UIProvider>
    </StoreProvider>
  );
}
