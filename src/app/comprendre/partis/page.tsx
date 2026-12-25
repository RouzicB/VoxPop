import type { Metadata } from 'next';
import { Partis } from '../../../ecrans/comprendre';

export const metadata: Metadata = { title: 'Les partis politiques' };

export default function Page() {
  return <Partis />;
}
