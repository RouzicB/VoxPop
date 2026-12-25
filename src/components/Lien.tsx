'use client';
// Internal link. Next.js preloads every visible link by default; here a page is only
// downloaded when it is visited (eco-design).
import NextLink from 'next/link';
import type { ComponentProps } from 'react';

export function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
