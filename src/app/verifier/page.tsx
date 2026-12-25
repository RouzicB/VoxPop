import type { Metadata } from 'next';
import { Verifier } from '../../ecrans/verifier';

export const metadata: Metadata = { title: 'Vérifier une info' };

export default function Page() {
  return <Verifier />;
}
