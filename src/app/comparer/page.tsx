import type { Metadata } from 'next';
import { Themes } from '../../ecrans/comparer';

export const metadata: Metadata = { title: 'Comparer les programmes' };

export default function Page() {
  return <Themes />;
}
