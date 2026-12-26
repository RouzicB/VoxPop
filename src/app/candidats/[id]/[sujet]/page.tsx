import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CANDIDATS, nomComplet } from '../../../../data/candidats';
import { analyse } from '../../../../data/analyses';
import { pagesOfficielles } from '../../../../data/documents';
import { THEMES } from '../../../../data/themes';
import { Proposition } from '../../../../ecrans/comparer';

type Props = { params: Promise<{ id: string; sujet: string }> };

const PROPOSITIONS = CANDIDATS.flatMap((c) =>
  THEMES.flatMap((t) => t.sujets.map((s) => ({ c, s, texte: s.propositions[c.id] }))).filter((x) => x.texte),
);

export const generateStaticParams = () => PROPOSITIONS.map(({ c, s }) => ({ id: c.id, sujet: s.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, sujet } = await params;
  const p = PROPOSITIONS.find(({ c, s }) => c.id === id && s.id === sujet);
  if (!p) notFound();
  return { title: `${nomComplet(p.c)} : ${p.s.titre}`, description: p.texte ?? undefined };
}

export default async function Page({ params }: Props) {
  const { id, sujet } = await params;
  const p = PROPOSITIONS.find(({ c, s }) => c.id === id && s.id === sujet);
  return <Proposition analyse={p ? analyse(p.s.theme, p.s.id, p.c.id) : null} officiels={p ? pagesOfficielles(p.c.id, p.s.id) : []} />;
}
