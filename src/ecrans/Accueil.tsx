'use client';
// D01 / M01 · Aujourd'hui
import { Link } from '../components/Lien';
import { cx, useHydrate, useTirage } from '../lib/utils';
import { Icon } from '../components/icons/Icon';
import { BadgeVerdict, Bouton, EnteteSection, IconeTheme, Initiale, Portrait } from '../components/ui';
import { CarteVideo, CarteShort } from '../components/cartes';
import { MotDuJour } from '../components/MotDuJour';
import { Page } from '../components/layout/Layout';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { CANDIDATS, nomComplet, partiDe } from '../data/candidats';
import { THEMES, THEMES_PAR_ID, nbPropositions, nbSujets } from '../data/themes';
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

/** Sun over the waves, in the shapes and colours of the footer and of the banners. It rises once, when the page opens. */
function Soleil() {
  const { etapes } = useStore();
  const faites = etapes.filter(Boolean).length;
  const hydrate = useHydrate();
  const j = joursAvant();
  return (
    <Link href="/mon-vote" className="soleil">
      <svg className="soleil__dessin" viewBox="0 0 560 440" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <g className="soleil__astre">
          <circle cx="280" cy="206" r="232" fill="var(--rose)" />
          <circle cx="280" cy="206" r="200" fill="var(--terracotta)" />
          <circle cx="280" cy="206" r="168" fill="var(--orange)" />
          <circle cx="280" cy="206" r="136" fill="var(--moutarde)" />
        </g>
        <path d="M-200 322C-120 292 -40 292 40 322S200 352 280 322S440 292 520 322S680 352 760 322V700H-200Z" fill="var(--sauge)" />
        <path d="M-200 350C-140 376 -60 376 0 350S140 324 200 350S340 376 400 350S540 324 600 350S740 376 800 350V700H-200Z" fill="var(--petrole)" />
        <path d="M-200 392C-120 366 -40 366 40 392S200 418 280 392S440 366 520 392S680 418 760 392V700H-200Z" fill="var(--chocolat)" />
      </svg>
      <span className="soleil__compte">
        <strong>{hydrate ? j : '\u00a0'}</strong>
        <span>{!hydrate || j > 1 ? 'jours' : 'jour'} avant le premier tour</span>
      </span>
      <span className="soleil__vote">
        Prépare ton vote <span>{faites} étape{faites > 1 ? 's' : ''} sur 4</span>
        <Icon name="chevron-right" size={18} />
      </span>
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
          <span className="surtitre">Débat d’exemple à {PROCHAIN.heure}</span>
          <strong className="prochain__titre">{PROCHAIN.titre}</strong>
          <span className="prochain__detail">
            <span className="desktop-only">{PROCHAIN.detail}</span>
            <span className="mobile-only">{PROCHAIN.detail}</span>
          </span>
        </span>
      </Link>
      <div className="prochain__bas">
        <span className="avatars">
          {PROCHAIN.invites.map((lettre) => (
            <Initiale key={lettre} lettre={lettre} taille={30} />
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

const NB_PROPOSITIONS = THEMES.reduce((n, t) => n + t.sujets.reduce((m, s) => m + nbPropositions(s), 0), 0);

export function Accueil() {
  const hydrate = useHydrate();
  const theme = THEMES_PAR_ID.logement;
  const { ordre: candidats, attente } = useTirage(CANDIDATS);
  const [grande, ...autres] = DECRYPTAGES_ACCUEIL.map((id) => VIDEOS_PAR_ID[id]);
  return (
    <Page className="accueil">
      <section className="carte hero" aria-labelledby="h-accueil">
        <div className="hero__texte">
          <p className="accueil__date">{hydrate ? dateDuJour() : '\u00a0'}</p>
          <h1 className="hero__titre" id="h-accueil">Comprends l’élection, sans qu’on te dise quoi penser.</h1>
          <p className="hero__intro">{CANDIDATS.length} candidats, {NB_PROPOSITIONS} propositions, et la source de chacune.</p>
          <div className="hero__actions">
            <Bouton to="/comparer" icone="scale">Comparer les programmes</Bouton>
            <Bouton variante="contour" to="/shorts" icone="circle-play">Regarder un short</Bouton>
          </div>
        </div>
        <Soleil />
      </section>

      <section className="accueil__section" aria-labelledby="h-lire">
        <EnteteSection titre="À lire" id="h-lire" />
        <div className="accueil__colonnes">
          <Link href={`/comparer/${theme.id}/${theme.sujets[0].id}`} className="une">
            <img src={imgLogement.src} alt="" className="une__img" loading="lazy" decoding="async" />
            <span className="une__voile" aria-hidden />
            <span className="une__puce"><span aria-hidden />Thème du jour</span>
            <span className="une__bas">
              <strong className="une__titre">Logement</strong>
              <span className="une__sous">Qui propose quoi ?<span className="desktop-only"> Les programmes côte à côte.</span></span>
              <span className="une__meta">{CANDIDATS.length} candidats comparés en 3 min de lecture</span>
              <span className="une__btn">
                Voir le comparatif
                <Icon name="arrow-right" size={18} />
              </span>
            </span>
          </Link>
          <div className="accueil__cote">
            <VerifieSemaine />
            <MotDuJour />
          </div>
        </div>
      </section>

      <section className="regarder" aria-labelledby="h-regarder">
        <EnteteSection titre="À regarder" lien="/comprendre" lienLabel={<>Toutes<span className="desktop-only"> les vidéos</span></>} id="h-regarder" />
        <div className="regarder__videos">
          <div className="regarder__grande"><CarteVideo video={grande} /></div>
          <ul className="regarder__liste">
            {autres.map((v) => <li key={v.id}><CarteVideo video={v} horizontal /></li>)}
          </ul>
        </div>
        <EnteteSection titre="Shorts" lien="/shorts" lienLabel={<>Tous<span className="desktop-only"> les shorts</span></>} niveau={3} />
        <ul className="rail rail--shorts">
          {SHORTS_ACCUEIL.map((id) => (
            <li key={id}><CarteShort short={SHORTS.find((s) => s.id === id)!} /></li>
          ))}
        </ul>
      </section>

      <section className="accueil__section" aria-labelledby="h-candidats">
        <EnteteSection titre={<>Les {CANDIDATS.length} candidats</>} lien="/comparer" lienLabel="Les comparer" id="h-candidats" />
        <ul className={cx('galerie', attente)} key={String(attente)}>
          {candidats.map((c) => (
            <li key={c.id}>
              <Link href={`/candidats/${c.id}`} className="galerie__candidat">
                <Portrait src={c.photo} taille={120} className="arche" />
                <strong>{nomComplet(c)}</strong>
                <span>{partiDe(c).nom}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="galerie__note">L’ordre est tiré au sort à chaque visite.</p>
      </section>

      <section className="accueil__section" aria-labelledby="h-themes">
        <EnteteSection titre="Explorer par thème" lien="/comparer" lienLabel={<>Tous<span className="desktop-only"> les thèmes</span></>} id="h-themes" />
        <ul className="carte tuiles-themes">
          {THEMES.map((t) => (
            <li key={t.id}>
              <Link href={`/comparer/${t.id}`} className="famille__theme">
                <span className="famille__picto"><IconeTheme theme={t} /></span>
                <span className="famille__nom"><strong>{t.titre}</strong><span>{nbSujets(t)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="accueil__section" aria-labelledby="h-debat">
        <EnteteSection titre="Prochain débat" lien="/debats" lienLabel={<>Tous<span className="desktop-only"> les débats</span></>} id="h-debat" />
        <ProchainDebat />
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
