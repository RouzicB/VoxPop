import type { Metadata } from 'next';
import { MotDePasse } from '../../ecrans/compte';

export const metadata: Metadata = { title: 'Mot de passe oublié' };

export default function Page() {
  return <MotDePasse />;
}
