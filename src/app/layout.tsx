import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/jost/latin-400.css';
import '@fontsource/jost/latin-500.css';
import '@fontsource/jost/latin-600.css';
import '@fontsource/jost/latin-700.css';
import '@fontsource/modak/latin-400.css';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/layout.css';
import '../styles/ui.css';
import '../styles/pages.css';
import '../styles/comprendre.css';
import '../styles/compte.css';
import '../styles/verifier.css';
import '../styles/comparer.css';
import '../styles/accueil.css';
import '../styles/quiz.css';
import '../styles/grands-ecrans.css';
import '../styles/animations.css';
import { Fournisseurs } from '../components/Fournisseurs';
import { Layout } from '../components/layout/Layout';
import { SCRIPT_DEMARRAGE } from '../lib/demarrage';

export const metadata: Metadata = {
  title: { default: 'VoxPop — l’info politique sans parti pris', template: '%s — VoxPop' },
  description:
    'VoxPop — l’info politique des 18-25 ans, sans parti pris. Comparer les programmes, comprendre, suivre les débats et vérifier les infos.',
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(max-width: 959px)', color: '#3A2620' }, // colour of the mobile header, in both themes
    { media: '(prefers-color-scheme: light)', color: '#F7F1E6' },
    { media: '(prefers-color-scheme: dark)', color: '#1A120F' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The start-up script sets data-theme and data-texte on <html> before React takes over.
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DEMARRAGE }} />
      </head>
      <body>
        <Fournisseurs>
          <Layout>{children}</Layout>
        </Fournisseurs>
      </body>
    </html>
  );
}
