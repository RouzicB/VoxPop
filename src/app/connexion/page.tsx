import type { Metadata } from 'next';
import { Connexion } from '../../ecrans/compte';

export const metadata: Metadata = { title: 'Connexion' };

export default function Page() {
  return <Connexion />;
}
