'use client';
// D01 / M01 · Aujourd'hui
import { Link } from '../components/Lien';
import { useHydrate } from '../lib/utils';
import { Icon } from '../components/icons/Icon';
import { BadgeVerdict, CarteTheme, EnteteSection, Portrait } from '../components/ui';
import { CarteVideo, CarteShort } from '../components/cartes';
import { Page } from '../components/layout/Layout';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { CANDIDATS_PAR_ID } from '../data/candidats';
import { THEMES } from '../data/themes';
import { DECRYPTAGES_ACCUEIL, SHORTS, SHORTS_ACCUEIL, VIDEOS_PAR_ID } from '../data/comprendre';
import { VERIFICATIONS, VERIFS_RECENTES } from '../data/verifications';
import { PROCHAIN } from '../data/debats';
import imgLogement from '../assets/img/logement.webp';

const PREMIER_TOUR = new Date('2027-04-11T08:00:00');

function dateDuJour() {
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
}

function joursAvant() {
  return Math.max(0, Math.ceil((PREMIER_TOUR.getTime() - Date.now()) / 86_400_000));
}

function CompteARebours() {
  const { etapes } = useStore();
  const faites = etapes.filter(Boolean).length;
  const hydrate = useHydrate();
  const j = joursAvant();
  return (
    <Link href="/mon-vote" className="rebours">
      <span className="rebours__jours">
        <strong>{hydrate ? j : '–'}</strong>
        <span>{!hydrate || j > 1 ? 'jours' : 'jour'}</span>
      </span>
      <span className="rebours__txt">
        <strong>avant le premier tour</strong>
        <span>Prêt·e à voter ? {faites} étape{faites > 1 ? 's' : ''} sur 4</span>
        <span className="rebours__barre" aria-hidden><span style={{ width: `${(faites / 4) * 100}%` }} /></span>
      </span>
      <Icon name="chevron-right" size={20} />
    </Link>
  );
}

function ProchainDebat() {
  const { rappels, basculer } = useStore();
  const { toast } = useUI();
  const actif = rappels.includes(PROCHAIN.id);
  return (
    <article className="carte prochain">
      <Link href="/debats" className="prochain__lien">
        <span className="badge-date"><span>{PROCHAIN.jour}</span><strong>{PROCHAIN.num}</strong></span>
        <span className="prochain__txt">
          <span className="surtitre">Prochain débat · {PROCHAIN.heure}</span>
          <strong className="prochain__titre">{PROCHAIN.titre}</strong>
          <span className="prochain__detail">
            <span className="desktop-only">{PROCHAIN.detail}</span>
            <span className="mobile-only">5 candidats invités · 2 jeunes citoyens</span>
          </span>
        </span>
      </Link>
      <div className="prochain__bas">
        <span className="avatars">
          {PROCHAIN.invites.map((id) => (
            <Portrait key={id} src={CANDIDATS_PAR_ID[id].photo} taille={30} bord />
          ))}
          <span className="avatars__plus mobile-only">+ 2 citoyens</span>
        </span>
        <button
          type="button"
          className={actif ? 'rappel rappel--actif' : 'rappel'}
          aria-pressed={actif}
          onClick={() => {
            const ajoute = basculer('rappels', PROCHAIN.id);
            toast(ajoute ? 'Rappel activé : on te prévient 1 h avant' : 'Rappel retiré', ajoute ? 'bell-ring' : 'bell');
          }}
        >
          <Icon name={actif ? 'bell-ring' : 'bell'} size={16} />
          {actif ? 'Rappel activé' : 'Me rappeler'}
        </button>
      </div>
    </article>
  );
}

function VerifieSemaine() {
  const items = VERIFS_RECENTES.map((id) => VERIFICATIONS.find((v) => v.id === id)!);
  return (
    <section className="carte verifie-semaine" aria-labelledby="verif-semaine">
      <EnteteSection titre="Vérifié cette semaine" lien="/verifier" id="verif-semaine" niveau={2} />
      <ul className="verifie-semaine__liste">
        {items.map((v) => (
          <li key={v.id}>
            <Link href={`/verifier/${v.id}`} className="verifie-semaine__item">
              <span className="verifie-semaine__meta">
                <BadgeVerdict verdict={v.verdict} />
                <span className="mobile-only">{v.ilYa}</span>
              </span>
              <span className="verifie-semaine__cite">{v.citation}</span>
              <span className="verifie-semaine__sources mobile-only"><Icon name="library" size={14} /> {v.sources.length} sources officielles</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Accueil() {
  const hydrate = useHydrate();
  const theme = THEMES[0];
  return (
    <Page className="accueil">
      <div className="accueil__haut">
        <div>
          <p className="accueil__date">{hydrate ? dateDuJour() : '\u00a0'}</p>
          <h1 className="accueil__titre">Aujourd’hui sur VoxPop</h1>
        </div>
        <CompteARebours />
      </div>

      <div className="accueil__colonnes">
        <Link href={`/comparer/${theme.id}/${theme.sujets[0].id}`} className="une">
          <img src={imgLogement.src} alt="" className="une__img" fetchPriority="high" />
          <span className="une__voile" aria-hidden />
          <span className="une__puce"><span aria-hidden />Thème du jour</span>
          <span className="une__bas">
            <strong className="une__titre">Logement</strong>
            <span className="une__sous">Qui propose quoi ?<span className="desktop-only"> Les 12 programmes côte à côte.</span></span>
            <span className="une__meta">12 candidats comparés · lecture 3 min</span>
            <span className="une__btn">
              Voir le comparatif
              <Icon name="arrow-right" size={18} />
            </span>
          </span>
        </Link>
        <div className="accueil__cote">
          <ProchainDebat />
          <VerifieSemaine />
        </div>
      </div>

      <section className="accueil__section" aria-labelledby="h-decryptages">
        <EnteteSection titre={<>Décryptages en 90<span className="desktop-only"> secondes</span><span className="mobile-only"> s</span></>} lien="/comprendre/election-presidentielle" id="h-decryptages" />
        <ul className="rail rail--4">
          {DECRYPTAGES_ACCUEIL.map((id) => (
            <li key={id}><CarteVideo video={VIDEOS_PAR_ID[id]} /></li>
          ))}
        </ul>
      </section>

      <section className="accueil__section" aria-labelledby="h-shorts">
        <EnteteSection titre="Shorts" lien="/shorts" id="h-shorts" />
        <ul className="rail rail--shorts">
          {SHORTS_ACCUEIL.map((id) => (
            <li key={id}><CarteShort short={SHORTS.find((s) => s.id === id)!} /></li>
          ))}
        </ul>
      </section>

      <section className="accueil__section" aria-labelledby="h-themes">
        <EnteteSection titre="Explorer par thème" lien="/comparer" lienLabel={<>Tous<span className="desktop-only"> les thèmes</span></>} id="h-themes" />
        <ul className="grille-themes grille-themes--accueil">
          {THEMES.slice(0, 4).map((t) => (
            <li key={t.id}>
              <CarteTheme to={`/comparer/${t.id}`} titre={t.titre} icone={t.icone} teinte={t.teinte} sousTitre="4 sujets à comparer" />
            </li>
          ))}
        </ul>
      </section>

      <section className="accueil__section mobile-only" aria-labelledby="h-apropos">
        <h2 className="titre-section" id="h-apropos">À propos de VoxPop</h2>
        <ul className="carte liste-liens">
          {[
            { to: '/methode', icone: 'scale', titre: 'Méthode et neutralité', sous: 'Ordre tiré au sort, sources citées', teinte: 'petrole' },
            { to: '/methode/charte', icone: 'scroll-text', titre: 'Charte de modération', teinte: 'rose' },
            { to: '/methode/accessibilite', icone: 'leaf', titre: 'Accessibilité et éco-conception', teinte: 'sauge' },
            { to: '/compte', icone: 'settings', titre: 'Compte et préférences', teinte: 'moutarde' },
          ].map((l) => (
            <li key={l.to}>
              <Link href={l.to} className="liste-liens__item">
                <span className={`pastille teinte-${l.teinte}`}><Icon name={l.icone as 'scale'} size={18} /></span>
                <span className="liste-liens__txt"><strong>{l.titre}</strong>{l.sous && <span>{l.sous}</span>}</span>
                <Icon name="chevron-right" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
