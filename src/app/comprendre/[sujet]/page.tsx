import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUJETS_COMPRENDRE } from '../../../data/comprendre';
import { SujetComprendre } from '../../../ecrans/comprendre';

type Props = { params: Promise<{ sujet: string }> };

/** Subjects without videos (Sénat, partis) have their own route. */
const SUJETS = SUJETS_COMPRENDRE.filter((s) => s.videos);

export const generateStaticParams = () => SUJETS.map((s) => ({ sujet: s.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sujet } = await params;
  const s = SUJETS.find((x) => x.id === sujet);
  if (!s) notFound();
  return { title: s.titre, description: s.description };
}

export default function Page() {
  return <SujetComprendre />;
}
