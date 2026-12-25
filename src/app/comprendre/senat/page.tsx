import type { Metadata } from 'next';
import { Lois } from '../../../ecrans/senat';

export const metadata: Metadata = { title: 'Lois votées au Sénat' };

export default function Page() {
  return <Lois />;
}
