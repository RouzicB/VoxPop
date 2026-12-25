import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CANDIDATS, nomComplet, partiDe } from '../../../data/candidats';
import { Candidat } from '../../../ecrans/comparer';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => CANDIDATS.map((c) => ({ id: c.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const c = CANDIDATS.find((x) => x.id === id);
  if (!c) notFound();
  return { title: nomComplet(c), description: `${partiDe(c).nom} · ${c.fonction}. Ses propositions, thème par thème.` };
}

export default function Page() {
  return <Candidat />;
}
