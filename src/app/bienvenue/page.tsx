import type { Metadata } from 'next';
import { Bienvenue } from '../../ecrans/divers';

export const metadata: Metadata = { title: 'Bienvenue' };

export default function Page() {
  return <Bienvenue />;
}
