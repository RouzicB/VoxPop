import type { Metadata } from 'next';
import { SuiviSignalement } from '../../../../ecrans/debats';

export const metadata: Metadata = { title: 'Suivi de ton signalement' };

export default function Page() {
  return <SuiviSignalement />;
}
