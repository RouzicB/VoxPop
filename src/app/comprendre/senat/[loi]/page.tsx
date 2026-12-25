import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOIS, loi as trouverLoi } from '../../../../data/senat';
import { VoteLoi } from '../../../../ecrans/senat';

type Props = { params: Promise<{ loi: string }> };

export const generateStaticParams = () => LOIS.map((l) => ({ loi: l.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { loi } = await params;
  const l = trouverLoi(loi);
  if (!l) notFound();
  return { title: l.titre, description: l.resume };
}

export default function Page() {
  return <VoteLoi />;
}
