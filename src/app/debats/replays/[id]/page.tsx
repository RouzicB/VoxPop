import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { REPLAYS, replay } from '../../../../data/debats';
import { Replay } from '../../../../ecrans/debats';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => REPLAYS.map((r) => ({ id: r.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const r = replay(id);
  if (!r) notFound();
  return { title: `Replay : ${r.titre}` };
}

export default function Page() {
  return <Replay />;
}
