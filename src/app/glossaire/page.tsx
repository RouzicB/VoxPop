import type { Metadata } from 'next';
import { Glossaire } from '../../ecrans/comprendre';

export const metadata: Metadata = { title: 'Glossaire A–Z' };

export default function Page() {
  return <Glossaire />;
}
