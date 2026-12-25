import type { Metadata } from 'next';
import { MesDonnees } from '../../../ecrans/compte';

export const metadata: Metadata = { title: 'Mes données' };

export default function Page() {
  return <MesDonnees />;
}
