import type { Metadata } from 'next';
import { Quiz } from '../../ecrans/quiz';

export const metadata: Metadata = {
  title: 'Teste tes connaissances',
  description: 'Dix vraies propositions, une par candidat : à toi de trouver qui les défend.',
};

export default function Page() {
  return <Quiz />;
}
