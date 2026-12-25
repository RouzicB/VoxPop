import type { Metadata } from 'next';
import { Rejoindre } from '../../../../ecrans/debats';

export const metadata: Metadata = { title: 'Rejoindre le direct' };

export default function Page() {
  return <Rejoindre />;
}
