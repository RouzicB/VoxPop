'use client';
// M33 first launch, D13/M17 Mon vote, 404.
import { useRouter } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import type { IconName } from '../components/icons/iconData';
import { Bandeau, Bouton, EnteteSection } from '../components/ui';
import { Logo, Page } from '../components/layout/Layout';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { cx } from '../lib/utils';
import { THEMES } from '../data/themes';
import { VIDEOS_PAR_ID } from '../data/comprendre';
import { VERIFICATIONS } from '../data/verifications';
import { CANDIDATS_PAR_ID, nomComplet, type CandidatId } from '../data/candidats';
import imgMairie from '../assets/img/mairie.webp';
import imgProcuration from '../assets/img/procuration-en-ligne.webp';
import imgEcole from '../assets/img/ecole-jules-ferry.webp';

/* ---------- M33 · Premier lancement ---------- */

export function Bienvenue() {
  const { terminerOnboarding } = useStore();
  const router = useRouter();
  const fin = (to: string) => {
    terminerOnboarding();
    router.replace(to);
  };
  const pictos: [IconName, string, string][] = [
    ['scale', 'Comparer', 'teinte-rose'],
    ['shield-check', 'Vérifier', 'teinte-sauge'],
    ['messages-square', 'Débattre', 'teinte-moutarde'],
    ['book-open', 'Comprendre', 'teinte-petrole'],
  ];
  return (
    <div className="bienvenue">
      <ul className="bienvenue__pictos" aria-hidden>
        {pictos.map(([i, l, t]) => (
          <li key={l} className={t}><Icon name={i} size={26} /><span>{l}</span></li>
        ))}
      </ul>
      <div className="bienvenue__corps">
        <Logo taille={48} />
        <h1>Comprends l’élection, sans qu’on te dise quoi penser.</h1>
        <ul className="bienvenue__liste">
          <li><Icon name="scale" size={20} /> Compare les programmes thème par thème</li>
          <li><Icon name="shield-check" size={20} /> Vérifie une info vue sur les réseaux</li>
          <li><Icon name="messages-square" size={20} /> Regarde les débats, participe si tu veux</li>
        </ul>
        <div className="carte bienvenue__note">
          <p><strong>Neutre, sans pub. Compte requis seulement pour le direct</strong></p>
          <p>Ordre des candidats tiré au sort, sources toujours citées.</p>
        </div>
        <Bouton pleine onClick={() => fin('/')}>Commencer</Bouton>
        <Bouton variante="lien" onClick={() => fin('/methode')}>Comment on reste neutre</Bouton>
      </div>
    </div>
  );
}

/* ---------- D13 / M17 · Mon vote ---------- */

function CaseEtape({ i }: { i: number }) {
  const { etapes, basculerEtape } = useStore();
  const { toast } = useUI();
  const fait = etapes[i];
  return (
    <button
      type="button"
      className={cx('etape__case', fait && 'etape__case--faite')}
      aria-pressed={fait}
      onClick={() => {
        basculerEtape(i);
        if (!fait) toast('Étape faite, bravo !', 'circle-check');
      }}
    >
      <span className="etape__rond" aria-hidden>{fait && <Icon name="check" size={14} strokeWidth={2.5} />}</span>
      {fait ? 'Étape faite' : 'Marquer cette étape comme faite'}
    </button>
  );
}

function Etape({ n, titre, icone, sous, children }: { n: number; titre: string; icone: IconName; sous: string; children: React.ReactNode }) {
  const { etapes } = useStore();
  return (
    <article className={cx('carte etape', etapes[n - 1] && 'etape--faite')}>
      <header className="etape__entete">
        <span className="etape__num">{etapes[n - 1] ? <Icon name="check" size={16} strokeWidth={2.5} /> : n}</span>
        <div>
          <p className="surtitre">Étape {n}</p>
          <h2>{titre}</h2>
        </div>
        <Icon name={icone} size={22} className="etape__icone" />
      </header>
      <p className="etape__sous">{sous}</p>
      <div className="etape__corps">{children}</div>
      <CaseEtape i={n - 1} />
    </article>
  );
}

function Plan() {
  return (
    <svg viewBox="0 0 370 104" className="plan" role="img" aria-label="Plan : 8 minutes à pied jusqu’au bureau n° 12, école Jules Ferry">
      <rect width="370" height="104" fill="var(--fond-accentue)" />
      <g fill="var(--fond-carte)" opacity="0.9">
        {Array.from({ length: 18 }, (_, i) => (
          <rect key={i} x={(i % 6) * 62 + 6} y={Math.floor(i / 6) * 36 + 4} width="52" height="26" rx="3" />
        ))}
      </g>
      <rect x="6" y="76" width="80" height="26" rx="3" fill="var(--teinte-sauge)" />
      <text x="14" y="94" fontSize="7" fill="var(--texte-secondaire)">Square des Lilas</text>
      <path d="M-10 26 L380 4" stroke="var(--teinte-moutarde)" strokeWidth="12" />
      <path d="M210 0 L250 104" stroke="var(--teinte-moutarde)" strokeWidth="8" />
      <path d="M96 92 L100 64 L200 64 L198 46" fill="none" stroke="var(--cta-fond)" strokeWidth="2.5" strokeDasharray="3 4" strokeLinecap="round" />
      <circle cx="96" cy="92" r="6" fill="var(--cta-fond)" stroke="#fff" strokeWidth="2" />
      <path d="M198 46 c-9 0 -9 -16 0 -22 c9 6 9 22 0 22z" fill="var(--palette-terracotta)" transform="translate(0 -4)" />
      <circle cx="198" cy="30" r="3" fill="#fff" />
      <rect x="182" y="4" width="62" height="18" rx="4" fill="#fffcf7" />
      <text x="188" y="12" fontSize="6.5" fontWeight="700" fill="var(--palette-chocolat)">Bureau n° 12</text>
      <text x="188" y="19" fontSize="5.5" fill="#6b5649">École Jules Ferry</text>
      <rect x="122" y="70" width="46" height="13" rx="6.5" fill="var(--cta-fond)" />
      <text x="128" y="79" fontSize="6.5" fontWeight="600" fill="#fffcf7">8 min à pied</text>
    </svg>
  );
}

function libelleEnregistre(chemin: string): { titre: string; type: string } {
  const p = chemin.split('/').filter(Boolean);
  if (p[0] === 'comparer' && p[2]) {
    const t = THEMES.find((x) => x.id === p[1]);
    const s = t?.sujets.find((x) => x.id === p[2]);
    return { titre: s ? `${t!.titre} : ${s.titre}` : chemin, type: 'Comparer' };
  }
  if (p[0] === 'decryptages') return { titre: VIDEOS_PAR_ID[p[1]]?.titre ?? chemin, type: 'Décryptage' };
  if (p[0] === 'verifier') return { titre: VERIFICATIONS.find((v) => v.id === p[1])?.citation ?? chemin, type: 'Vérification' };
  if (p[0] === 'candidats' && p[2]) {
    const c = CANDIDATS_PAR_ID[p[1] as CandidatId];
    return { titre: c ? `Proposition de ${nomComplet(c)}` : chemin, type: 'Proposition' };
  }
  if (p[0] === 'debats') return { titre: 'Replay du débat', type: 'Débat' };
  return { titre: chemin, type: 'Page' };
}

/** Pages saved before the real candidates replaced the sample ones may be gone. */
function existeEncore(chemin: string): boolean {
  const [section, a, b] = chemin.split('/').filter(Boolean);
  const sujets = THEMES.flatMap((t) => t.sujets);
  if (section === 'candidats') return b ? sujets.some((s) => s.id === b && s.propositions[a as CandidatId]) : a in CANDIDATS_PAR_ID;
  if (section === 'comparer' && b) return sujets.some((s) => s.id === b && s.theme === a);
  return true;
}

export function MonVote() {
  const { etapes, rappels, basculer, enregistres } = useStore();
  const { toast } = useUI();
  const faites = etapes.filter(Boolean).length;
  const dates = [['Date limite d’inscription', '5 mars'], ['Premier tour', '11 avril'], ['Second tour', '25 avril']];
  const gardes = enregistres.filter(existeEncore);
  return (
    <Page className="mon-vote">
      <Bandeau titre="Prêt·e à voter ?" intro="4 étapes pour être sûr·e de pouvoir voter. Aucune ne demande pour qui tu votes." motif="soleil-levant">
        <div className="mon-vote__progres">
          <span className="mon-vote__barre" role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={faites} aria-label="Étapes faites">
            <span style={{ width: `${(faites / 4) * 100}%` }} />
          </span>
          <strong>{faites} / 4</strong>
        </div>
      </Bandeau>

      <div className="grille-etapes">
        <Etape n={1} titre="Suis-je inscrit·e sur les listes ?" icone="user-round" sous="Ça prend une minute sur service-public.fr.">
          <div className="lien-officiel">
            <img src={imgMairie.src} alt="" loading="lazy" />
            <div>
              <p className="lien-officiel__site"><Icon name="globe" size={14} /> service-public.fr</p>
              <strong>Vérifier ton inscription électorale</strong>
              <p>Et retrouver ton bureau de vote, sur le site officiel et gratuit.</p>
              <Bouton taille="sm" iconeFin="external-link" href="https://www.service-public.fr/particuliers/vosdroits/services-en-ligne-et-formulaires/ISE">Vérifier mon inscription</Bouton>
            </div>
          </div>
        </Etape>

        <Etape n={2} titre="Les dates clés" icone="calendar" sous="">
          <ul className="dates-cles">
            {dates.map(([d, jour], i) => {
              const id = `date:${i}`;
              const actif = rappels.includes(id);
              return (
                <li key={d}>
                  <span>{d}</span>
                  <span className="etiquette etiquette--moutarde">{jour}</span>
                  <button
                    type="button"
                    className={cx('btn-icone', actif && 'btn-icone--actif')}
                    style={{ width: 36, height: 36 }}
                    aria-pressed={actif}
                    aria-label={`${actif ? 'Retirer le rappel' : 'Me rappeler'} : ${d}`}
                    onClick={() => toast(basculer('rappels', id) ? 'Rappel activé' : 'Rappel retiré', 'bell')}
                  >
                    <Icon name={actif ? 'bell-ring' : 'bell'} size={18} fill={actif ? 'var(--palette-moutarde)' : 'var(--palette-moutarde)'} />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="info-encart"><Icon name="info" size={16} /> Dates de 2027, annoncées par l’Élysée et le ministère de l’Intérieur le 23 décembre 2026. Active les rappels pour ne rien rater.</p>
        </Etape>

        <Etape n={3} titre="Je ne peux pas me déplacer" icone="file-check" sous="Fais ta procuration en ligne, en 3 étapes.">
          <div className="lien-officiel">
            <img src={imgProcuration.src} alt="" loading="lazy" />
            <div>
              <p className="lien-officiel__site"><Icon name="globe" size={14} /> maprocuration.gouv.fr</p>
              <strong>Faire ta procuration en ligne</strong>
              <p>Puis 5 min au commissariat ou à la gendarmerie pour la valider.</p>
              <Bouton taille="sm" variante="contour" iconeFin="external-link" href="https://www.maprocuration.gouv.fr">Faire une procuration</Bouton>
            </div>
          </div>
        </Etape>

        <Etape n={4} titre="Où est mon bureau de vote ?" icone="map-pin" sous="C’est écrit sur ta carte électorale.">
          <Plan />
          <div className="bureau">
            <img src={imgEcole.src} alt="" loading="lazy" width={36} height={36} />
            <div>
              <strong>École Jules Ferry</strong>
              <p>8 rue des Lilas, ouvert de 8 h à 19 h</p>
            </div>
            <Bouton taille="sm" variante="contour" iconeFin="external-link" href="https://www.service-public.fr/particuliers/vosdroits/services-en-ligne-et-formulaires/ISE">Trouver mon bureau</Bouton>
          </div>
        </Etape>
      </div>

      <p className="note-tirage"><Icon name="lock" size={16} /> VoxPop ne te demande jamais pour qui tu votes.</p>

      {gardes.length > 0 && (
        <section aria-labelledby="h-gardes">
          <EnteteSection titre="Gardé pour plus tard" id="h-gardes" />
          <ul className="carte liste-liens">
            {gardes.map((ch) => {
              const l = libelleEnregistre(ch);
              return (
                <li key={ch} className="liste-gardee">
                  <Link href={ch} className="liste-liens__item">
                    <span className="pastille teinte-moutarde"><Icon name="bookmark" size={18} /></span>
                    <span className="liste-liens__txt"><strong>{l.titre}</strong><span>{l.type}</span></span>
                  </Link>
                  <button type="button" className="btn-icone" style={{ width: 40, height: 40 }} aria-label={`Retirer : ${l.titre}`} onClick={() => basculer('enregistres', ch)}>
                    <Icon name="x" size={18} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Page>
  );
}

/* ---------- 404 ---------- */

export function Introuvable() {
  return (
    <Page etroite className="introuvable">
      <h1 className="titre-page">Cette page n’existe pas (ou plus)</h1>
      <p>Le lien est peut-être incomplet. Tu peux repartir de l’accueil ou chercher ce qui t’intéresse.</p>
      <div className="actions">
        <Bouton to="/" icone="house">Revenir à l’accueil</Bouton>
        <Bouton to="/comparer" variante="contour" icone="scale">Comparer les programmes</Bouton>
      </div>
    </Page>
  );
}
