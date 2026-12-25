import type { Metadata } from 'next';
import { Inscription } from '../../ecrans/compte';

export const metadata: Metadata = { title: 'Créer un compte' };

export default function Page() {
  return <Inscription />;
}
