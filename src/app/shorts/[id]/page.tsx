import type { Metadata } from 'next';
import { SHORTS } from '../../../data/comprendre';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => SHORTS.map((s) => ({ id: s.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = SHORTS.find((x) => x.id === id);
  return { title: s?.titre ?? 'Shorts', description: s?.description };
}

/** Rendered by the layout. An unknown id falls back to the first short. */
export default function Page() {
  return null;
}
