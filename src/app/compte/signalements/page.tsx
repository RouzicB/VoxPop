import type { Metadata } from 'next';
import { MesSignalements } from '../../../ecrans/compte';

export const metadata: Metadata = { title: 'Mes signalements' };

export default function Page() {
  return <MesSignalements />;
}
