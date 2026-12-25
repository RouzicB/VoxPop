import type { Metadata } from 'next';
import { Compte } from '../../ecrans/compte';

export const metadata: Metadata = { title: 'Préférences' };

export default function Page() {
  return <Compte />;
}
