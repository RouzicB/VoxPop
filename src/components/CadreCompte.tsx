// Frame of the account and method pages: same layout as Comprendre, a column of links and a single card.
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Link } from './Lien';
import { Icon, type IconName } from './icons/Icon';
import { Bandeau } from './ui';
import { Page } from './layout/Layout';
import { useStore } from '../state/store';
import { cx } from '../lib/utils';

type Lien = { to: string; label: string; sous: string; icone: IconName; teinte: string };

function Liste({ liens }: { liens: Lien[] }) {
  const pathname = usePathname();
  return (
    <ul>
      {liens.map((l) => {
        const actif = pathname === l.to;
        return (
          <li key={l.to}>
            <Link href={l.to} className={cx('barre-laterale__item', actif && 'barre-laterale__item--actif')} aria-current={actif ? 'page' : undefined}>
              <span className={cx('pastille', `teinte-${l.teinte}`)}><Icon name={l.icone} size={18} /></span>
              <span className="barre-laterale__txt"><strong>{l.label}</strong><span>{l.sous}</span></span>
              <Icon name="chevron-right" size={18} className="barre-laterale__chevron" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function BarreCompte() {
  const { signalements } = useStore();
  const n = signalements.length;
  return (
    <div className="barre-comprendre desktop-only">
      <nav className="carte barre-laterale" aria-label="Compte et méthode">
        <h2 className="barre-laterale__titre"><Icon name="user-round" size={18} /> Mon compte</h2>
        <Liste
          liens={[
            { to: '/compte', label: 'Préférences', sous: 'Affichage, vidéos, rappels', icone: 'settings', teinte: 'moutarde' },
            { to: '/compte/donnees', label: 'Mes données', sous: 'Les télécharger, les effacer', icone: 'lock', teinte: 'sauge' },
            { to: '/compte/signalements', label: 'Mes signalements', sous: n ? `${n} envoyé${n > 1 ? 's' : ''}` : 'Aucun pour le moment', icone: 'flag', teinte: 'rose' },
          ]}
        />
        <h2 className="barre-laterale__titre"><Icon name="scale" size={18} /> Notre méthode</h2>
        <Liste
          liens={[
            { to: '/methode', label: 'Neutralité', sous: 'Nos règles, nos financements', icone: 'shuffle', teinte: 'petrole' },
            { to: '/methode/equite', label: 'Temps de parole', sous: 'Avant la présidentielle', icone: 'timer', teinte: 'moutarde' },
            { to: '/methode/charte', label: 'Charte de modération', sous: 'Pour les débats en direct', icone: 'scroll-text', teinte: 'rose' },
            { to: '/methode/accessibilite', label: 'Accessibilité', sous: 'Et éco-conception', icone: 'leaf', teinte: 'sauge' },
          ]}
        />
      </nav>
    </div>
  );
}

/** `sujet` gives the colours of the banner. `action` sits at the right of the title. */
export function CadreCompte({ page, sujet, titre, action, className, children }: {
  page: 'compte' | 'methode'; sujet: string; titre: string; action?: ReactNode; className?: string; children: ReactNode;
}) {
  return (
    <Page className={cx('cadre-compte', className)}>
      <div className="mise-en-page-laterale">
        <BarreCompte />
        <article className="carte panneau">
          <Bandeau page={page} sujet={sujet} titre={titre}>{action}</Bandeau>
          {children}
        </article>
      </div>
    </Page>
  );
}
