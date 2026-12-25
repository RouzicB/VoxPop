import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { VIDEOS } from '../../../data/comprendre';
import { Decryptage } from '../../../ecrans/comprendre';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => VIDEOS.map((v) => ({ id: v.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const v = VIDEOS.find((x) => x.id === id);
  if (!v) notFound();
  return { title: v.titre, description: v.resume };
}

export default function Page() {
  return <Decryptage />;
}
