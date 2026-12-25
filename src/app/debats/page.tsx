import type { Metadata } from 'next';
import { Debats } from '../../ecrans/debats';

export const metadata: Metadata = { title: 'Débats' };

export default function Page() {
  return <Debats />;
}
