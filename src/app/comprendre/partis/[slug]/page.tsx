import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PRESENTATIONS_PARTIS, presentationParSlug } from '../../../../data/partis';
import { Parti } from '../../../../ecrans/comprendre';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => PRESENTATIONS_PARTIS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = presentationParSlug(slug);
  if (!p) notFound();
  return { title: p.nom, description: p.positionnement };
}

export default function Page() {
  return <Parti />;
}
