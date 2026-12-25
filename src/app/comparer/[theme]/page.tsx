import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { THEMES, THEMES_PAR_ID, type ThemeId } from '../../../data/themes';
import { Theme } from '../../../ecrans/comparer';

type Props = { params: Promise<{ theme: string }> };

export const generateStaticParams = () => THEMES.map((t) => ({ theme: t.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { theme } = await params;
  const t = THEMES_PAR_ID[theme as ThemeId];
  if (!t) notFound();
  return { title: t.titre, description: t.intro };
}

export default function Page() {
  return <Theme />;
}
