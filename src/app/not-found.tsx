import type { Metadata } from 'next';
import { Introuvable } from '../ecrans/divers';

export const metadata: Metadata = { title: 'Page introuvable' };

export default function NotFound() {
  return <Introuvable />;
}
