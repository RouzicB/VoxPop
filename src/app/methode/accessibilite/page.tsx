import type { Metadata } from 'next';
import { Accessibilite } from '../../../ecrans/methode';

export const metadata: Metadata = { title: 'Accessibilité et éco-conception' };

export default function Page() {
  return <Accessibilite />;
}
