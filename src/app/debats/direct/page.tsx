import type { Metadata } from 'next';
import { Direct } from '../../../ecrans/debats';

export const metadata: Metadata = { title: 'Débat en direct' };

export default function Page() {
  return <Direct />;
}
