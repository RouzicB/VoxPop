import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { VERIFICATIONS, verification } from '../../../data/verifications';
import { FicheVerif } from '../../../ecrans/verifier';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => VERIFICATIONS.map((v) => ({ id: v.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const v = verification(id);
  if (!v) notFound();
  return { title: v.citation };
}

export default function Page() {
  return <FicheVerif />;
}
