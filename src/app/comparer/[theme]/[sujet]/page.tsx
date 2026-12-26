import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CANDIDATS } from '../../../../data/candidats';
import { pagesOfficielles } from '../../../../data/documents';
import { THEMES, trouverSujet } from '../../../../data/themes';
import { Comparatif } from '../../../../ecrans/comparer';

type Props = { params: Promise<{ theme: string; sujet: string }> };

export const generateStaticParams = () => THEMES.flatMap((t) => t.sujets.map((s) => ({ theme: t.id, sujet: s.id })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { theme, sujet } = await params;
  const trouve = trouverSujet(theme, sujet);
  if (!trouve) notFound();
  return { title: `${trouve.theme.titre} : ${trouve.sujet.titre}`, description: trouve.sujet.question };
}

export default async function Page({ params }: Props) {
  const { sujet } = await params;
  return <Comparatif officiels={CANDIDATS.flatMap((c) => pagesOfficielles(c.id, sujet))} />;
}
