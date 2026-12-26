'use client';
// App shell: top bar (desktop), title/back bars and bottom tab bar (mobile), footer.
import { useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Link } from '../Lien';
import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/iconData';
import { cx, partager } from '../../lib/utils';
import { revenir, usePageSuivante } from '../../lib/mouvement';
import { handleDe, type Handle } from '../../lib/routes';
import { useStore } from '../../state/store';
import { useUI } from '../../state/ui';
import { BoutonIcone } from '../ui';
import { Recherche } from './Recherche';
import { Superpositions } from './Superpositions';
import frise from '../../assets/motifs/mon-vote-frise.svg';

export type Onglet = 'accueil' | 'comparer' | 'comprendre' | 'debats' | 'verifier';

const ONGLETS: { id: Onglet; label: string; icone: IconName; to: string }[] = [
  { id: 'accueil', label: 'Accueil', icone: 'house', to: '/' },
  { id: 'comparer', label: 'Comparer', icone: 'scale', to: '/comparer' },
  { id: 'comprendre', label: 'Comprendre', icone: 'book-open', to: '/comprendre' },
  { id: 'debats', label: 'Débats', icone: 'messages-square', to: '/debats' },
  { id: 'verifier', label: 'Vérifier', icone: 'shield-check', to: '/verifier' },
];

export function ongletDe(path: string): Onglet | null {
  if (path === '/') return 'accueil';
  if (/^\/(comparer|candidats)/.test(path)) return 'comparer';
  if (/^\/(comprendre|decryptages|glossaire|shorts|infographies|quiz)/.test(path)) return 'comprendre';
  if (path.startsWith('/debats')) return 'debats';
  if (path.startsWith('/verifier')) return 'verifier';
  return null;
}

export function Logo({ taille = 34, texte = true }: { taille?: number; texte?: boolean }) {
  return (
    <span className="logo">
      <span className="logo__marque" style={{ width: taille, height: taille }}>
        <Icon name="messages-square" size={taille * 0.6} color="#fffcf7" fill="var(--palette-orange)" strokeWidth={2} />
      </span>
      {texte && <span className="logo__texte">voxpop</span>}
    </span>
  );
}

/** The sun of the bars stays where it was when the page is outside the five sections: it sets there, and rises there again. */
function useDernierRang(rang: number) {
  const [dernier, setDernier] = useState(Math.max(0, rang));
  if (rang >= 0 && rang !== dernier) setDernier(rang);
  return dernier;
}

/** Same dark panel and same sun as on phones. */
function EnteteDesktop() {
  const pathname = usePathname();
  const actif = ongletDe(pathname);
  const dernier = useDernierRang(ONGLETS.findIndex((o) => o.id === actif));
  const surMonVote = pathname === '/mon-vote';
  const { setRecherche } = useUI();
  const { compte } = useStore();
  return (
    <header className="entete desktop-only">
      <div className="entete__contenu">
        <Link href="/" className="entete__logo" aria-label="VoxPop, accueil">
          <Logo />
        </Link>
        <nav aria-label="Navigation principale">
          <ul className={cx('entete__onglets', !actif && 'entete__onglets--couche')}>
            {ONGLETS.map((o, i) => (
              <li key={o.id}>
                <Link href={o.to} className={cx('entete__onglet', actif === o.id && 'entete__onglet--actif')} aria-current={actif === o.id ? 'page' : undefined}>
                  <span className={cx('entete__icone', dernier === i && 'entete__icone--soleil')}><Icon name={o.icone} size={18} /></span>
                  {o.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="entete__recherche" onClick={() => setRecherche(true)} aria-label="Rechercher">
          <Icon name="search" size={18} />
          <span>Rechercher…</span>
        </button>
        <Link href="/mon-vote" className={cx('entete__monvote', surMonVote && 'entete__monvote--actif')} aria-current={surMonVote ? 'page' : undefined}>
          <Icon name="vote" size={18} />
          Mon vote
        </Link>
        <Link href="/compte" className={cx('entete__compte', compte && 'entete__compte--connecte')} aria-label={compte ? `Mon compte (${compte.pseudo})` : 'Compte et préférences'}>
          <Icon name="user-round" size={20} />
        </Link>
      </div>
    </header>
  );
}

/* A page can replace the static mobile bar title (e.g. the candidate name on M06). */
let titreMobile: string | undefined;
const abonnesTitre = new Set<() => void>();
const changerTitre = (t: string | undefined) => {
  titreMobile = t;
  abonnesTitre.forEach((f) => f());
};

export function useTitreMobile(titre: string | undefined) {
  useEffect(() => {
    changerTitre(titre);
    return () => changerTitre(undefined);
  }, [titre]);
}

function useTitreCourant() {
  return useSyncExternalStore(
    (f) => {
      abonnesTitre.add(f);
      return () => abonnesTitre.delete(f);
    },
    () => titreMobile,
    () => undefined,
  );
}

function BarreMobile({ handle }: { handle: Handle }) {
  const titreDynamique = useTitreCourant();
  const { setRecherche, toast } = useUI();
  const { basculer, enregistres } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const barre = handle.barre ?? 'retour';
  const onglet = ONGLETS.find((o) => o.to === pathname);
  if (barre === 'aucune') return null;

  if (barre === 'accueil' || barre === 'racine') {
    return (
      <header className="barre-mobile mobile-only">
        {barre === 'accueil' ? (
          <Link href="/" aria-label="VoxPop, accueil"><Logo taille={32} /></Link>
        ) : (
          <h1 className="barre-mobile__titre-racine">
            {onglet && <span className="barre-mobile__picto"><Icon name={onglet.icone} size={20} /></span>}
            {handle.titre}
          </h1>
        )}
        <div className="barre-mobile__actions">
          <button type="button" className="barre-mobile__rond barre-mobile__recherche" onClick={() => setRecherche(true)} aria-label="Rechercher">
            <Icon name="search" size={19} />
            <span>Rechercher…</span>
          </button>
          {barre === 'accueil' && (
            <Link href="/compte" className="barre-mobile__rond" aria-label="Compte et préférences">
              <Icon name="user-round" size={19} />
            </Link>
          )}
          <Link href="/mon-vote" className="barre-mobile__monvote">
            <Icon name="vote" size={17} />
            Mon vote
          </Link>
        </div>
      </header>
    );
  }

  const garde = enregistres.includes(pathname);
  return (
    <header className="barre-mobile barre-mobile--retour mobile-only">
      <BoutonIcone icone="chevron-left" label="Retour" iconeTaille={24} onClick={() => revenir(router, handle.retour)} />
      <p className="barre-mobile__titre">{titreDynamique ?? handle.titre}</p>
      <div className="barre-mobile__droite">
        {handle.actions?.includes('partager') && (
          <BoutonIcone
            icone="share-2"
            label="Partager"
            onClick={async () => {
              const r = await partager(document.title);
              if (r === 'copie') toast('Lien copié', 'link');
            }}
          />
        )}
        {handle.actions?.includes('garder') && (
          <BoutonIcone
            icone="bookmark"
            label={garde ? 'Retirer de Mon vote' : 'Garder dans Mon vote'}
            className={garde ? 'btn-icone--actif' : undefined}
            onClick={() => {
              const ajoute = basculer('enregistres', pathname);
              toast(ajoute ? 'Gardé dans Mon vote' : 'Retiré de Mon vote', 'bookmark');
            }}
          />
        )}
      </div>
    </header>
  );
}

/** Dark pill at the bottom of phones. A small sun rises behind the current section and travels to the next one. */
function BarreOnglets() {
  const pathname = usePathname();
  const router = useRouter();
  const actif = ongletDe(pathname);
  // The sun leaves as soon as the finger lifts, without waiting for the page
  const [vise, setVise] = useState<Onglet | null>(null);
  const [arrivee, setArrivee] = useState(pathname);
  if (arrivee !== pathname) { setArrivee(pathname); setVise(null); }
  const montre = vise ?? actif;
  const rang = ONGLETS.findIndex((o) => o.id === montre);
  const dernier = useDernierRang(rang);
  return (
    <nav className="onglets mobile-only" aria-label="Navigation principale">
      <ul className={cx(rang < 0 && 'onglets--couche')} style={{ '--rang': dernier } as CSSProperties}>
        {ONGLETS.map((o) => (
          <li key={o.id}>
            <Link
              href={o.to}
              className={cx('onglets__item', montre === o.id && 'onglets__item--actif')}
              aria-current={actif === o.id ? 'page' : undefined}
              onTouchStart={() => { if (o.to !== pathname) router.prefetch(o.to); }}
              onClick={(e) => {
                if (o.to !== pathname) return setVise(o.id);
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="onglets__icone"><Icon name={o.icone} size={22} /></span>
              <span className="onglets__nom">{o.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const PIED: { titre: string; liens: [string, string][] }[] = [
  { titre: 'Comprendre', liens: [['Décryptages en 90 s', '/comprendre'], ['Glossaire A–Z', '/glossaire'], ['Teste tes connaissances', '/quiz'], ['Lois votées au Sénat', '/comprendre/senat']] },
  { titre: 'Participer', liens: [['Agenda des débats', '/debats'], ['Poser une question', '/debats/direct'], ['Vérifier une info', '/verifier']] },
  {
    titre: 'VoxPop',
    liens: [
      ['Méthode et neutralité', '/methode'],
      ['Charte de modération', '/methode/charte'],
      ['Accessibilité et éco-conception', '/methode/accessibilite'],
      ['Mes données', '/compte/donnees'],
    ],
  },
];

/** The top bar, mirrored. */
function Pied() {
  const pathname = usePathname();
  return (
    <footer className="pied desktop-only">
      <div className="pied__fond" style={{ backgroundImage: `url("${frise.src}")` }} aria-hidden />
      <div className="pied__corps">
        <div className="pied__marque">
          <p className="pied__logo">voxpop</p>
          <p className="pied__slogan">L’info politique des 18-25 ans,<br />sans parti pris.</p>
        </div>
        <div className="pied__colonnes">
          {PIED.map((c) => (
            <div key={c.titre}>
              <p className="pied__titre">{c.titre}</p>
              <ul>
                {c.liens.map(([l, to]) => (
                  <li key={l}><Link href={to} aria-current={to === pathname ? 'page' : undefined}>{l}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="pied__mentions">
        <p>© 2026 VoxPop</p>
        <p>Hébergé en Europe, site éco-conçu</p>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const chemin = usePathname();
  const handle = handleDe(chemin);
  usePageSuivante(chemin);
  const { setRecherche } = useUI();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setRecherche(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setRecherche]);

  if (handle.plein) {
    return (
      <>
        <a href="#contenu" className="skip-link">Aller au contenu</a>
        <main id="contenu" className="principal principal--plein">
          {children}
        </main>
        <Superpositions />
      </>
    );
  }

  return (
    <div className={cx('appli', handle.immersif && 'appli--immersif', handle.sansOnglets && 'appli--sans-onglets')}>
      <a href="#contenu" className="skip-link">Aller au contenu</a>
      <div className="fond-rubans" aria-hidden />
      <EnteteDesktop />
      <BarreMobile handle={handle} />
      <main id="contenu" className="principal" tabIndex={-1}>
        {children}
      </main>
      <Pied />
      <BarreOnglets />
      <Recherche />
      <Superpositions />
    </div>
  );
}

/** Page container with the standard width and vertical rhythm. A new page fades in (animations.css). */
export function Page({ children, className, etroite }: { children: ReactNode; className?: string; etroite?: boolean }) {
  return <div className={cx('page', 'container', etroite && 'page--etroite', className)}>{children}</div>;
}
