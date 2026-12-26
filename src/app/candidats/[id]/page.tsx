import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { analyse } from '../../../data/analyses';
import { CANDIDATS, nomComplet, partiDe } from '../../../data/candidats';
import { pagesOfficielles } from '../../../data/documents';
import { THEMES } from '../../../data/themes';
import { Candidat } from '../../../ecrans/comparer';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => CANDIDATS.map((c) => ({ id: c.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const c = CANDIDATS.find((x) => x.id === id);
  if (!c) notFound();
  return { title: nomComplet(c), description: `${c.fonction}, ${partiDe(c).nom}. Ses propositions, thème par thème.` };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const c = CANDIDATS.find((x) => x.id === id);
  if (!c) notFound();
  const analyses = THEMES.flatMap((t) => t.sujets.map((s) => ({ s, a: analyse(t.id, s.id, c.id) })));
  const pourToi = Object.fromEntries(analyses.map(({ s, a }) => [s.id, a?.pourToi ?? '']));
  // One line per document, even when several proposals quote different pages of it
  const documents = new Map(analyses.flatMap(({ a }) => a?.sources ?? []).map((x) => [x.url.split('#')[0], { ...x, url: x.url.split('#')[0] }]));
  const sources = [...documents.values()].sort((a, b) => a.texte.localeCompare(b.texte, 'fr'));
  return <Candidat pourToi={pourToi} sources={sources} officiels={pagesOfficielles(c.id)} />;
}
