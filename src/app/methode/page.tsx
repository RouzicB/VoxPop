import type { Metadata } from 'next';
import { Methode } from '../../ecrans/methode';

export const metadata: Metadata = { title: 'Méthode et neutralité' };

export default function Page() {
  return <Methode />;
}
