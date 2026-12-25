import type { Metadata } from 'next';
import { MonVote } from '../../ecrans/divers';

export const metadata: Metadata = { title: 'Mon vote' };

export default function Page() {
  return <MonVote />;
}
