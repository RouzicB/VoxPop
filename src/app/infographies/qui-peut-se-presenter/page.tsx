import type { Metadata } from 'next';
import { Infographie } from '../../../ecrans/comprendre';

export const metadata: Metadata = { title: 'Qui peut se présenter à la présidentielle ?' };

export default function Page() {
  return <Infographie />;
}
