import type { Metadata } from 'next';
import { Charte } from '../../../ecrans/methode';

export const metadata: Metadata = { title: 'Charte de modération' };

export default function Page() {
  return <Charte />;
}
