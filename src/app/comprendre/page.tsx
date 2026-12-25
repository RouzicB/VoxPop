import type { Metadata } from 'next';
import { Comprendre } from '../../ecrans/comprendre';

export const metadata: Metadata = { title: 'Comprendre' };

export default function Page() {
  return <Comprendre />;
}
