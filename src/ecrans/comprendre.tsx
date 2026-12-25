'use client';
// Comprendre: M07 feed, D17/M34 subject, D07/M08 explainer, M22 infographic, D08/M23 glossary,
// D21/M36 shorts, D21/M38 parties and party pages.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import { Bouton, BoutonPartager, Champ, EnteteSection, FilAriane, Feuille, Portrait, Puce, Segment, Sources, Vide } from '../components/ui';
import { CarteShort, CarteVideo } from '../components/cartes';
import { BarreComprendre, teinteSujet } from '../components/BarreComprendre';
import { Lecteur } from '../components/Lecteur';
import { Page } from '../components/layout/Layout';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { cx, horloge, partager, useAncre, useHydrate } from '../lib/utils';
import { pdf } from '../lib/pdf';
import {
  SHORTS, SUJETS_COMPRENDRE, VIDEOS_PAR_ID, duree, dureeLongue, sujetComprendre, sujetDeVideo,
} from '../data/comprendre';
import coin56 from '../assets/motifs/debats-coin-56.svg';
import { GLOSSAIRE, GLOSSAIRE_PAR_SLUG, chercherMots, motDuJour } from '../data/glossaire';
import { PRESENTATIONS_PARTIS, presentationParSlug } from '../data/partis';
import { CANDIDATS_PAR_ID, PARTIS, libelleCandidat, nomComplet } from '../data/candidats';
import { Introuvable } from './divers';

/* ---------- /comprendre ---------- */

export function Comprendre() {
  return (
    <>
      <div className="desktop-only"><VueSujet id="election-presidentielle" /></div>
      <div className="mobile-only"><FilMobile /></div>
    </>
  );
}

/** The word changes every day: hidden until the visitor's date is known. */
function useMotDuJour() {
  const hydrate = useHydrate();
  return { mot: motDuJour(hydrate ? new Date() : new Date(0)), attente: !hydrate && 'attente-visite' };
}

type FiltreFil = 'tout' | 'videos' | 'infographies';

const INFOGRAPHIES_FIL = [
  { to: '/infographies/qui-peut-se-presenter', titre: 'Qui peut se présenter ?', detail: 'Infographie · lecture 2 min', teinte: 'terracotta' },
  { to: '/comprendre/senat/logement-etudiant', titre: 'Vote d’une loi au Sénat', detail: 'Hémicycle · 348 sièges', teinte: 'petrole' },
  { to: '/comprendre/partis', titre: 'Les partis politiques', detail: 'Fiches · 12 partis', teinte: 'moutarde' },
];

function VideoUne({ id, surtitre, accroche }: { id: string; surtitre?: string; accroche?: string }) {
  const v = VIDEOS_PAR_ID[id];
  return (
    <Link href={`/decryptages/${v.id}`} className="video-une">
      <span className="video-une__img">
        {v.image ? <img src={v.image} alt="" loading="lazy" decoding="async" /> : <span className="damier-vignette" />}
        <span className="carte-video__voile" aria-hidden />
        {surtitre && <span className="video-une__surtitre">{surtitre}</span>}
        {accroche && <span className="video-une__accroche">{accroche}</span>}
        <span className="duree">{duree(v.duree)}</span>
      </span>
      <span className="video-une__bas">
        <span className="video-une__chaine" aria-hidden>VP</span>
        <span className="video-une__txt">
          <strong>{v.titre}</strong>
          <span>VoxPop Décryptage · {dureeLongue(v.duree)} · sous-titrée</span>
        </span>
      </span>
    </Link>
  );
}

function FilMobile() {
  const [filtre, setFiltre] = useState<FiltreFil>('tout');
  const { mot, attente } = useMotDuJour();
  const videos = filtre !== 'infographies';
  return (
    <Page className="fil-decryptages">
      <div className="puces puces--rail" role="group" aria-label="Filtrer le fil">
        <Puce actif={filtre === 'tout'} onClick={() => setFiltre('tout')}>Tout</Puce>
        <Puce actif={filtre === 'videos'} onClick={() => setFiltre('videos')} icone="circle-play">Vidéos</Puce>
        <Puce actif={filtre === 'infographies'} onClick={() => setFiltre('infographies')} icone="chart-no-axes-column">Infographies</Puce>
        <Puce to="/glossaire" icone="book-open">Glossaire</Puce>
      </div>

      {videos && (
        <>
          <section aria-labelledby="h-sujets">
            <h2 className="titre-section" id="h-sujets">Explorer par sujet</h2>
            <p className="fil-decryptages__sous">Toutes les vidéos d’un sujet, dans le bon ordre.</p>
            <ul className="rail rail--sujets">
              {SUJETS_COMPRENDRE.map((s) => {
                const total = (s.videos ?? []).reduce((a, x) => a + (VIDEOS_PAR_ID[x.id]?.duree ?? 0), 0);
                return (
                  <li key={s.id}>
                    <Link href={s.lien ?? `/comprendre/${s.id}`} className="tuile-sujet">
                      <img src={coin56.src} alt="" className="tuile-sujet__coin" aria-hidden />
                      <span className={`pastille teinte-${teinteSujet(s.id)}`}><Icon name={s.icone} size={20} /></span>
                      <strong>{s.titre}</strong>
                      <span>{s.videos ? `${s.videos.length} vidéos · ${Math.round(total / 60)} min` : s.compteur}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <VideoUne id="bases-du-scrutin" surtitre="L’élection en 3 chiffres" accroche="2 tours · 500 parrainages · 5 ans" />

          <section aria-labelledby="h-shorts-m">
            <h2 className="titre-section" id="h-shorts-m">Shorts</h2>
            <p className="fil-decryptages__sous">Vidéos courtes et sous-titrées. Rien ne se lance tout seul.</p>
            <ul className="rail">
              {SHORTS.map((s) => <li key={s.id}><CarteShort short={s} petite /></li>)}
            </ul>
          </section>

          <section aria-labelledby="h-derniers">
            <EnteteSection titre="Décryptages vidéo" lien="/comprendre/election-presidentielle" id="h-derniers" />
            <ul className="fil-decryptages__videos">
              {['second-tour', 'qui-fait-quoi'].map((id) => <li key={id}><VideoUne id={id} /></li>)}
            </ul>
          </section>
        </>
      )}

      {filtre !== 'videos' && (
        <section aria-labelledby="h-infographies">
          <h2 className="titre-section" id="h-infographies">Infographies</h2>
          <ul className="liste-infographies">
            {INFOGRAPHIES_FIL.map((x) => (
              <li key={x.to}>
                <Link href={x.to} className="infographie-ligne">
                  <span className={`infographie-ligne__img teinte-pleine-${x.teinte}`} aria-hidden />
                  <span><strong>{x.titre}</strong><span>{x.detail}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={cx('carte carte-pad mot-du-jour-fil', attente)} aria-labelledby="h-mot-jour">
        <p className="surtitre"><Icon name="book-open" size={16} /> Mot du jour</p>
        <h2 id="h-mot-jour">{mot.mot}</h2>
        <p>{mot.court}</p>
        <Link href={`/glossaire#${mot.slug}`} className="lien-fleche">Voir dans le glossaire <Icon name="arrow-right" size={16} /></Link>
      </section>
    </Page>
  );
}

/* ---------- D17 / M34 · Sujet ---------- */

export function SujetComprendre() {
  const { sujet } = useParams<{ sujet: string }>();
  return <VueSujet id={sujet} />;
}

function VueSujet({ id }: { id: string }) {
  const s = sujetComprendre(id);
  const { vues, setPref } = useStore();
  const { ouvrirMot, toast } = useUI();
  const router = useRouter();
  const [filtre, setFiltre] = useState('Tout');
  const [tri, setTri] = useState<'conseille' | 'recentes'>('conseille');
  if (!s || !s.videos) return <Introuvable />;
  const liste = s.videos.map((x, i) => ({ ...x, v: VIDEOS_PAR_ID[x.id], n: i + 1 }));
  const total = liste.reduce((a, x) => a + x.v.duree, 0);
  const visibles = liste.filter((x) => filtre === 'Tout' || x.groupe === filtre);
  if (tri === 'recentes') visibles.reverse();
  const nbVues = liste.filter((x) => vues[x.id] === 'vue').length;
  const enCours = liste.find((x) => vues[x.id] === 'en-cours') ?? liste.find((x) => !vues[x.id]);
  const shorts = SHORTS.filter((x) => x.sujet === s.id);

  return (
    <Page className="sujet-comprendre">
      <FilAriane miettes={[{ label: 'Comprendre', to: '/comprendre' }, { label: s.titre }]} className="mobile-hidden" />
      <div className="mise-en-page-laterale">
        <BarreComprendre actif={s.id} />
        <div className="sujet-comprendre__principal">
          <header className="sujet-entete">
            <span className={`pastille pastille--grande teinte-${teinteSujet(s.id)}`}><Icon name={s.icone} size={26} /></span>
            <p className="surtitre">Sujet · Comprendre</p>
            <h1 className="titre-page">{s.titre}</h1>
            <p className="sujet-entete__desc">{s.description}</p>
            <ul className="meta-puces">
              <li><Icon name="circle-play" size={16} /> {liste.length} vidéos</li>
              <li><Icon name="clock" size={16} /> {Math.round(total / 60)} min au total</li>
              <li><Icon name="captions" size={16} /> Toutes sous-titrées</li>
              <li><Icon name="headphones" size={16} /> Disponibles en audio seul</li>
            </ul>
            <button type="button" className="btn-icone sujet-entete__partager" aria-label="Partager ce sujet" onClick={async () => { if ((await partager(s.titre)) === 'copie') toast('Lien copié', 'link'); }}>
              <Icon name="share-2" size={20} />
            </button>
          </header>

          {enCours && (
            <section className="carte reprendre" aria-label="Reprendre">
              <Link href={`/decryptages/${enCours.id}`} className="reprendre__vignette">
                {enCours.v.image ? <img src={enCours.v.image} alt="" loading="lazy" /> : <span className="damier-vignette" />}
                <span className="carte-video__num">Vidéo {enCours.n} sur {liste.length}</span>
                <span className="duree">{duree(enCours.v.duree)}</span>
              </Link>
              <div className="reprendre__txt">
                <p className="surtitre">{vues[enCours.id] ? 'Reprendre où tu t’es arrêté·e' : 'Commencer ici'}</p>
                <h2>{enCours.v.titre}</h2>
                <p>{enCours.v.resume}</p>
                <div className="reprendre__progres">
                  <span>Ta progression</span>
                  <span className="jauge" aria-hidden><span style={{ width: `${(nbVues / liste.length) * 100}%` }} /></span>
                  <span>{nbVues} vue{nbVues > 1 ? 's' : ''} sur {liste.length}</span>
                </div>
                <div className="actions">
                  <Bouton icone="play" to={`/decryptages/${enCours.id}`}>{vues[enCours.id] ? 'Reprendre' : 'Regarder'}</Bouton>
                  <Bouton variante="contour" icone="headphones" onClick={() => { setPref('audioSeul', true); router.push(`/decryptages/${enCours.id}`); }}>Audio seul</Bouton>
                </div>
              </div>
            </section>
          )}

          <div className="filtres">
            <div className="puces puces--rail">
              <Puce actif={filtre === 'Tout'} onClick={() => setFiltre('Tout')} compte={liste.length}>Tout</Puce>
              {s.groupes!.map((g) => (
                <Puce key={g} actif={filtre === g} onClick={() => setFiltre(g)} compte={liste.filter((x) => x.groupe === g).length}>{g}</Puce>
              ))}
            </div>
            <Segment label="Trier" valeur={tri} onChange={setTri} options={[{ v: 'conseille', label: 'Ordre conseillé' }, { v: 'recentes', label: 'Plus récentes' }]} />
          </div>

          <ul className="grille-videos">
            {visibles.map((x) => (
              <li key={x.id}><CarteVideo video={x.v} numero={`${x.n}/${liste.length}`} statut={vues[x.id]} /></li>
            ))}
          </ul>

          {shorts.length > 0 && (
            <section aria-labelledby="h-shorts-sujet">
              <EnteteSection titre="Shorts" lien={`/shorts/${shorts[0].id}`} id="h-shorts-sujet" />
              <p className="section-intro">Des vidéos courtes sur le même sujet. Rien ne se lance tout seul.</p>
              <ul className="rail rail--shorts">
                {shorts.slice(0, 4).map((x) => <li key={x.id}><CarteShort short={x} /></li>)}
              </ul>
            </section>
          )}

          <div className="sujet-comprendre__bas">
            {s.mots && (
              <section className="carte carte-pad mots-sujet" aria-labelledby="h-mots">
                <EnteteSection titre="Les mots du sujet" lien="/glossaire" lienLabel="Glossaire" id="h-mots" niveau={3} />
                <div className="puces">
                  {s.mots.map((m) => (
                    <button key={m} type="button" className="mot-sujet" onClick={() => ouvrirMot(m)}>
                      <Icon name="book-open" size={16} />
                      {m === 'election-presidentielle' ? 'Second tour' : m === 'exprimes' ? 'Suffrage exprimé' : GLOSSAIRE_PAR_SLUG[m].mot}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <div className="sujet-comprendre__sources">
              <Sources texte={s.sources ?? ''} />
              <p className="note-tirage"><Icon name="badge-check" size={16} /> Contenus revus par la rédaction le 12 octobre. Une erreur ? Signale-la depuis chaque vidéo.</p>
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}

/* ---------- D07 / M08 · Décryptage ---------- */

export function Decryptage() {
  const { id } = useParams<{ id: string }>();
  const v = VIDEOS_PAR_ID[id];
  const { marquerVue } = useStore();
  const { ouvrir } = useUI();
  const [t, setT] = useState(0);
  const [seek, setSeek] = useState<number | undefined>(undefined);
  const [transcription, setTranscription] = useState(true);
  const onTemps = useCallback((x: number) => setT(x), []);
  const onLecture = useCallback((enCours: boolean) => enCours && marquerVue(id, 'en-cours'), [id, marquerVue]);

  useEffect(() => {
    if (v && t >= v.duree) marquerVue(v.id, 'vue');
  }, [t, v, marquerVue]);

  if (!v) return <Introuvable />;
  const sujet = sujetDeVideo(v.id);
  const suite = (sujet?.videos ?? []).map((x) => x.id).filter((x) => x !== v.id);
  const idx = sujet?.videos?.findIndex((x) => x.id === v.id) ?? 0;
  const aSuivre = [...suite.slice(idx), ...suite.slice(0, idx)].slice(0, 3).map((x) => VIDEOS_PAR_ID[x]);
  const active = [...v.transcription].reverse().find((l) => l.t <= t) ?? v.transcription[0];

  return (
    <Page className="decryptage">
      <FilAriane miettes={[{ label: 'Comprendre', to: '/comprendre' }, ...(sujet ? [{ label: sujet.titre, to: `/comprendre/${sujet.id}` }] : []), { label: v.titre }]} />
      <div className="mise-en-page-2col">
        <div className="col-principale">
          <Lecteur
            titre={v.titre}
            image={v.image}
            duree={v.duree}
            sousTitres={v.id === 'second-tour' ? [{ t: 0, texte: v.sousTitre }] : v.transcription}
            chapitres={v.transcription.map((l) => l.t)}
            onTemps={onTemps}
            onLecture={onLecture}
            temps={seek}
            className="lecteur--bord-mobile"
          />
          <div className="decryptage__entete">
            <h1 className="titre-page">{v.titre}</h1>
            <div className="auteur">
              <span className="auteur__vp" aria-hidden>VP</span>
              <span>
                <strong>VoxPop Décryptage <Icon name="badge-check" size={16} fill="var(--palette-petrole)" /></strong>
                <span>{dureeLongue(v.duree)} · sous-titrée · mis à jour le {v.misAJour}</span>
              </span>
            </div>
            <div className="actions">
              <BoutonPartager titre={v.titre} />
              <Bouton variante="contour" taille="sm" icone="flag" onClick={() => ouvrir({ type: 'signaler-erreur', contexte: `Décryptage vidéo · ${dureeLongue(v.duree)}`, titre: v.titre })}>Signaler</Bouton>
            </div>
          </div>
          <section className="carte carte-pad resume" aria-label="L’essentiel">
            <p className="resume__chapo">{v.resume}</p>
            <ol className="resume__points">
              {v.points.map((p, i) => (
                <li key={p}><span>{i + 1}</span>{p}</li>
              ))}
            </ol>
            {v.id === 'qui-peut-se-presenter' && (
              <Bouton variante="tonal" taille="sm" icone="chart-no-axes-column" to="/infographies/qui-peut-se-presenter">Voir l’infographie</Bouton>
            )}
          </section>
          <Sources texte={v.sources} />
        </div>

        <aside className="col-laterale">
          {transcription ? (
            <section className="carte transcription" aria-labelledby="h-transcription">
              <div className="transcription__entete">
                <h2 id="h-transcription"><Icon name="file-text" size={18} /> Transcription</h2>
                <button type="button" className="btn-icone" style={{ width: 32, height: 32 }} aria-label="Masquer la transcription" onClick={() => setTranscription(false)}>
                  <Icon name="x" size={18} />
                </button>
              </div>
              <ol>
                {v.transcription.map((l) => (
                  <li key={l.t}>
                    <button type="button" className={cx('transcription__ligne', l === active && 'transcription__ligne--active')} onClick={() => setSeek(l.t + Math.random() * 0.001)}>
                      <span>{horloge(l.t)}</span>
                      {l.texte}
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          ) : (
            <Bouton variante="contour" icone="file-text" onClick={() => setTranscription(true)}>Afficher la transcription</Bouton>
          )}
          {aSuivre.length > 0 && (
            <section aria-labelledby="h-suivre">
              <h2 className="sous-titre" id="h-suivre">À suivre</h2>
              <ul className="liste-videos">
                {aSuivre.map((x) => <li key={x.id}><CarteVideo video={x} horizontal /></li>)}
              </ul>
            </section>
          )}
          <Link href="/glossaire" className="carte carte-pad encart-glossaire">
            <span className="pastille teinte-moutarde"><Icon name="book-open" size={18} /></span>
            <span><strong>Un mot t’échappe ?</strong><span>Ouvre le glossaire A–Z</span></span>
            <Icon name="chevron-right" size={18} />
          </Link>
        </aside>
      </div>
    </Page>
  );
}

/* ---------- M22 · Infographie ---------- */

const ETAPES_INFO = [
  'Être de nationalité française et avoir au moins 18 ans',
  'Réunir 500 parrainages d’élus, dans au moins 30 départements',
  'Déposer une déclaration de patrimoine',
  'Être validé par le Conseil constitutionnel',
];

export function Infographie() {
  const { toast } = useUI();
  const telecharger = () => {
    const blob = pdf([
      [20, true, 'Qui peut se présenter à la présidentielle ?'],
      [10, false, 'VoxPop · Infographie · lecture 2 min'],
      [12, false, ''],
      ...ETAPES_INFO.map((e, i) => [12, false, `Étape ${i + 1} : ${e}`] as [number, boolean, string]),
      [12, false, ''],
      [14, true, 'Les règles en chiffres'],
      [12, false, '500 parrainages d’élus : maires, députés, sénateurs…'],
      [12, false, '30 départements différents, au minimum'],
      [12, false, '50 signatures au plus par département, soit 10 %'],
      [12, false, ''],
      [10, false, 'Sources : Conseil constitutionnel, Code électoral.'],
    ]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'voxpop-qui-peut-se-presenter.pdf';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Fiche PDF enregistrée dans tes fichiers', 'download');
  };
  return (
    <Page className="infographie" etroite>
      <FilAriane miettes={[{ label: 'Comprendre', to: '/comprendre' }, { label: 'L’élection présidentielle', to: '/comprendre/election-presidentielle' }, { label: 'Infographie' }]} />
      <p className="surtitre"><Icon name="chart-no-axes-column" size={14} /> Infographie · lecture 2 min</p>
      <h1 className="titre-page">Qui peut se présenter à la présidentielle ?</h1>
      <ol className="info-etapes">
        {ETAPES_INFO.map((e, i) => (
          <li key={e} className="carte">
            <span className="info-etapes__num">Étape {i + 1}</span>
            <p>{e}</p>
          </li>
        ))}
      </ol>
      <section aria-labelledby="h-chiffres">
        <h2 className="titre-section" id="h-chiffres">Les règles en chiffres</h2>
        <ul className="info-chiffres">
          <li className="teinte-moutarde"><strong>500</strong><span>parrainages d’élus : maires, députés, sénateurs…</span></li>
          <li className="teinte-petrole"><strong>30</strong><span>départements différents, au minimum</span></li>
          <li className="teinte-rose"><strong>50</strong><span>signatures au plus par département, soit 10 %</span></li>
        </ul>
      </section>
      <p className="note-tirage"><Icon name="accessibility" size={16} /> Chaque visuel a une description lue par les lecteurs d’écran.</p>
      <Sources texte="Conseil constitutionnel, Code électoral" url="https://www.conseil-constitutionnel.fr" />
      <div className="actions">
        <BoutonPartager titre="Qui peut se présenter à la présidentielle ?" taille="md" />
        <Bouton variante="contour" icone="download" onClick={telecharger}>PDF · 2 Ko</Bouton>
      </div>
    </Page>
  );
}

/* ---------- D08 / M23 · Glossaire ---------- */

const LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const initiale = (mot: string) => mot.normalize('NFD').replace(/\p{Diacritic}/gu, '')[0].toUpperCase();

export function Glossaire() {
  const ancre = useAncre();
  const [q, setQ] = useState('');
  const [lettre, setLettre] = useState<string | null>(null);
  const [ouvert, setOuvert] = useState<string | null>(ancre || null);
  const [propose, setPropose] = useState(false);
  const [nouveau, setNouveau] = useState('');
  const { toast } = useUI();
  const { mot: jour, attente } = useMotDuJour();
  const presentes = new Set(GLOSSAIRE.map((m) => initiale(m.mot)));

  useEffect(() => {
    if (!ancre) return;
    setOuvert(ancre);
    setTimeout(() => document.getElementById(`mot-${ancre}`)?.scrollIntoView({ block: 'center' }), 50);
  }, [ancre]);

  const mots = useMemo(() => chercherMots(q).filter((m) => !lettre || initiale(m.mot) === lettre), [q, lettre]);
  const groupes = [...new Set(mots.map((m) => initiale(m.mot)))];

  return (
    <Page className="glossaire">
      <FilAriane miettes={[{ label: 'Comprendre', to: '/comprendre' }, { label: 'Glossaire A–Z' }]} />
      <header className="glossaire__entete">
        <h1 className="titre-page desktop-only">Glossaire A–Z</h1>
        <p>{GLOSSAIRE.length} mots expliqués simplement, de A à Z.</p>
      </header>
      <div className="glossaire__grille">
        <nav className="glossaire__index" aria-label="Index alphabétique">
          <button type="button" className={cx('lettre', !lettre && 'lettre--active')} onClick={() => setLettre(null)}>Tout</button>
          {LETTRES.map((l) => (
            <button key={l} type="button" className={cx('lettre', lettre === l && 'lettre--active')} disabled={!presentes.has(l)} onClick={() => setLettre(l)} aria-pressed={lettre === l}>
              {l}
            </button>
          ))}
        </nav>
        <div className="glossaire__liste">
          <Champ icone="search" type="search" placeholder="Chercher un mot : APL, scrutin, 49.3…" aria-label="Chercher un mot" value={q} onChange={(e) => setQ(e.target.value)} />
          {mots.length === 0 ? (
            <Vide titre={`Pas encore de définition pour « ${q} »`} texte="Propose-le : on l’ajoute avec une définition simple et sa source." />
          ) : (
            groupes.map((g) => (
              <section key={g} aria-label={`Lettre ${g}`}>
                <h2 className="glossaire__lettre">{g}</h2>
                <ul className="glossaire__mots">
                  {mots.filter((m) => initiale(m.mot) === g).map((m) => {
                    const o = ouvert === m.slug;
                    return (
                      <li key={m.slug} id={`mot-${m.slug}`} className={cx('carte mot', o && 'mot--ouvert')}>
                        <button type="button" className="mot__haut" aria-expanded={o} onClick={() => setOuvert(o ? null : m.slug)}>
                          <span>
                            <strong>{m.mot}</strong>
                            <span>{m.court}</span>
                          </span>
                          <Icon name="chevron-down" size={20} className="mot__chevron" />
                        </button>
                        {o && (
                          <div className="mot__corps">
                            <p>{m.long}</p>
                            {m.exemple && <p className="bulle-glossaire__ex">Exemple : {m.exemple}</p>}
                            <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="mot__source">
                              <Icon name="library" size={16} /> Source : {m.source.nom} <Icon name="external-link" size={14} />
                            </a>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </div>
        <aside className="glossaire__cote">
          <section className={cx('carte carte-pad mot-du-jour', attente)}>
            <p className="surtitre">Le mot du jour</p>
            <h2>{jour.mot}</h2>
            <p>{jour.long}</p>
            {jour.exemple && <p>{jour.exemple}</p>}
          </section>
          <section className="carte carte-pad">
            <h2 className="sous-titre">Un mot te manque ?</h2>
            <p className="section-intro">Dis-nous lequel : on l’ajoute avec une définition simple et sa source.</p>
            {propose ? (
              <form
                className="form-mot"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!nouveau.trim()) return;
                  toast('Merci ! On l’ajoute avec une définition et sa source.', 'send');
                  setNouveau('');
                  setPropose(false);
                }}
              >
                <Champ aria-label="Mot à ajouter" placeholder="ex. 49.3" value={nouveau} onChange={(e) => setNouveau(e.target.value)} autoFocus />
                <Bouton type="submit" pleine>Envoyer</Bouton>
              </form>
            ) : (
              <Bouton variante="contour" pleine onClick={() => setPropose(true)}>Proposer un mot</Bouton>
            )}
          </section>
        </aside>
      </div>
    </Page>
  );
}

/* ---------- D21 / M36 · Shorts ---------- */

export function Shorts() {
  const { id } = useParams<{ id?: string }>();
  const router = useRouter();
  const { prefs, setPref, utile, basculer, enregistres } = useStore();
  const { toast } = useUI();
  const index = Math.max(0, SHORTS.findIndex((s) => s.id === id));
  const s = SHORTS[index];
  const [t, setT] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [son, setSon] = useState(true);
  const [sources, setSources] = useState(false);
  const verrou = useRef(0);
  const toucher = useRef<number | null>(null);

  const aller = useCallback((delta: number) => {
    const n = (index + delta + SHORTS.length) % SHORTS.length;
    router.replace(`/shorts/${SHORTS[n].id}`);
  }, [index, router]);

  useEffect(() => { setT(0); setLecture(false); }, [index]);

  useEffect(() => {
    if (!lecture) return;
    const i = window.setInterval(() => setT((x) => (x + 1 >= s.duree ? (setLecture(false), s.duree) : x + 1)), 1000);
    return () => window.clearInterval(i);
  }, [lecture, s.duree]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.feuille')) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); aller(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); aller(-1); }
      if (e.key === ' ') { e.preventDefault(); setLecture((l) => !l); }
      if (e.key === 'Escape') router.back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aller, router]);

  const roue = (e: React.WheelEvent) => {
    const now = Date.now();
    if (Math.abs(e.deltaY) < 30 || now - verrou.current < 700) return;
    verrou.current = now;
    aller(e.deltaY > 0 ? 1 : -1);
  };

  const suivants = [1, 2, 3, 4].map((k) => SHORTS[(index + k) % SHORTS.length]);
  const estUtile = utile.includes(s.id);
  const garde = enregistres.includes(`/shorts/${s.id}`);

  return (
    <div className="shorts" onWheel={roue}>
      <button type="button" className="shorts__fermer" onClick={() => (window.history.length > 1 ? router.back() : router.push('/comprendre'))} aria-label="Fermer les shorts">
        <Icon name="x" size={22} color="#fffbf5" />
      </button>
      <div className="shorts__scene">
        <div
          className="shorts__lecteur"
          onTouchStart={(e) => (toucher.current = e.touches[0].clientY)}
          onTouchEnd={(e) => {
            if (toucher.current === null) return;
            const d = toucher.current - e.changedTouches[0].clientY;
            if (Math.abs(d) > 60) aller(d > 0 ? 1 : -1);
            toucher.current = null;
          }}
        >
          <img src={s.image} alt="" />
          <span className="shorts__voile" aria-hidden />
          <div className="shorts__progres" aria-hidden><span style={{ width: `${(t / s.duree) * 100}%` }} /></div>
          <div className="shorts__ctrl">
            <button type="button" onClick={() => setLecture(!lecture)} aria-label={lecture ? 'Pause' : 'Lecture'}><Icon name={lecture ? 'pause' : 'play'} size={20} color="#fffbf5" fill={lecture ? 'none' : '#fffbf5'} /></button>
            <button type="button" onClick={() => setSon(!son)} aria-label={son ? 'Couper le son' : 'Remettre le son'} aria-pressed={!son}><Icon name="volume-2" size={20} color="#fffbf5" fill="none" /></button>
            <button type="button" onClick={() => setPref('sousTitres', !prefs.sousTitres)} aria-label="Sous-titres" aria-pressed={prefs.sousTitres}><Icon name="captions" size={20} color="#fffbf5" fill={prefs.sousTitres ? 'var(--palette-moutarde)' : 'none'} /></button>
          </div>
          <button type="button" className={cx('shorts__centre', lecture && 'shorts__centre--lecture')} onClick={() => setLecture(!lecture)} aria-label={lecture ? 'Pause' : 'Lecture'}>
            <Icon name={lecture ? 'pause' : 'play'} size={30} color="#fffbf5" fill={lecture ? 'none' : '#fffbf5'} />
          </button>
          {prefs.sousTitres && <p className="shorts__st">{s.sousTitre}</p>}
          <div className="shorts__infos">
            <p className="shorts__auteur">
              <span className="auteur__vp" aria-hidden>VP</span>
              VoxPop Décryptage <Icon name="badge-check" size={14} color="#fffbf5" fill="var(--palette-petrole)" />
              <span className="shorts__tag">{s.tag}</span>
            </p>
            <h1>{s.titre}</h1>
            <p>{s.description}</p>
            {s.decryptage && (
              <Link href={`/decryptages/${s.decryptage}`} className="shorts__lien">Voir le décryptage complet <Icon name="arrow-right" size={16} /></Link>
            )}
          </div>
        </div>
        <ul className="shorts__actions">
          <li>
            <button type="button" aria-pressed={estUtile} onClick={() => basculer('utile', s.id)}>
              <span><Icon name="thumbs-up" size={22} fill={estUtile ? 'var(--palette-moutarde)' : 'none'} /></span>Utile
            </button>
          </li>
          <li><button type="button" onClick={() => setSources(true)}><span><Icon name="library" size={22} /></span>Sources</button></li>
          <li>
            <button type="button" onClick={async () => { const r = await partager(s.titre); if (r === 'copie') toast('Lien copié', 'link'); }}>
              <span><Icon name="share-2" size={22} /></span>Partager
            </button>
          </li>
          <li>
            <button type="button" aria-pressed={garde} onClick={() => toast(basculer('enregistres', `/shorts/${s.id}`) ? 'Gardé dans Mon vote' : 'Retiré de Mon vote', 'bookmark')}>
              <span><Icon name="bookmark" size={22} fill={garde ? 'var(--palette-moutarde)' : 'none'} /></span>Garder
            </button>
          </li>
        </ul>
      </div>
      <aside className="shorts__cote desktop-only">
        <div className="shorts__nav">
          <button type="button" onClick={() => aller(-1)} aria-label="Short précédent"><Icon name="arrow-up" size={22} /></button>
          <button type="button" onClick={() => aller(1)} aria-label="Short suivant"><Icon name="arrow-up" size={22} style={{ transform: 'rotate(180deg)' }} /></button>
          <p>Ou les flèches ↑ ↓ du clavier</p>
        </div>
        <h2 className="sous-titre">À suivre</h2>
        <ul className="shorts__suivants">
          {suivants.map((x) => (
            <li key={x.id}>
              <Link href={`/shorts/${x.id}`} replace>
                <img src={x.image} alt="" loading="lazy" />
                <span><strong>{x.titre}</strong><span>{x.tag} · {duree(x.duree)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      <Feuille ouvert={sources} onClose={() => setSources(false)} surTitre="Shorts" surIcone="library" titre="Sources" pied={<Bouton pleine onClick={() => setSources(false)}>Compris</Bouton>}>
        <p>{s.sources}</p>
        <p className="feuille__note">Chaque vidéo cite ses sources officielles. Une erreur ? Signale-la depuis le décryptage complet.</p>
      </Feuille>
    </div>
  );
}

/* ---------- D21 / M38 · Partis ---------- */

export function Partis() {
  return (
    <Page className="partis">
      <FilAriane miettes={[{ label: 'Comprendre', to: '/comprendre' }, { label: 'Les partis politiques' }]} />
      <div className="mise-en-page-laterale">
        <BarreComprendre actif="partis" />
        <div className="partis__principal">
          <header className="sujet-entete">
            <span className={`pastille pastille--grande teinte-${teinteSujet('partis')}`}><Icon name="flag" size={26} /></span>
            <p className="surtitre">Sujet · Comprendre</p>
            <h1 className="titre-page">Les partis politiques</h1>
            <p className="sujet-entete__desc">Une présentation courte de chaque parti qui présente un·e candidat·e en 2027 : son histoire, ce qu’il propose et sa candidature. Même mise en page pour tous, classement par ordre alphabétique.</p>
            <ul className="meta-puces">
              <li><Icon name="flag" size={16} /> 12 partis</li>
              <li><Icon name="users" size={16} /> 12 candidat·es</li>
              <li><Icon name="list" size={16} /> Ordre alphabétique</li>
              <li><Icon name="clock" size={16} /> Mis à jour le 9 déc.</li>
            </ul>
          </header>
          <ul className="grille-partis">
            {PRESENTATIONS_PARTIS.map((p) => {
              const c = CANDIDATS_PAR_ID[p.candidat];
              return (
                <li key={p.id}>
                  <Link href={`/comprendre/partis/${p.slug}`} className="carte carte-parti">
                    <span className="carte-parti__logo"><img src={PARTIS[p.id].logo} alt="" loading="lazy" /></span>
                    <strong>{p.nom}</strong>
                    <span className="carte-parti__creation">Création : {p.creation}</span>
                    <span className="carte-parti__pos">{p.positionnement}</span>
                    <span className="carte-parti__tags">{p.tags.map((t) => <span key={t} className="etiquette">{t}</span>)}</span>
                    <span className="carte-parti__cand">
                      <Portrait src={c.photo} taille={32} />
                      <span><span>{libelleCandidat(c)} 2027</span><strong>{nomComplet(c)}</strong></span>
                    </span>
                    <span className="carte-parti__voir">Voir la présentation <Icon name="chevron-right" size={14} /></span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="note-tirage"><Icon name="info" size={16} /> Partis ayant désigné un·e candidat·e pour 2027, par ordre alphabétique. Le programme complet est à lire sur le site officiel de chaque parti.</p>
        </div>
      </div>
    </Page>
  );
}

export function Parti() {
  const { slug } = useParams<{ slug: string }>();
  const p = presentationParSlug(slug);
  if (!p) return <Introuvable />;
  const c = CANDIDATS_PAR_ID[p.candidat];
  return (
    <Page className="parti">
      <FilAriane miettes={[{ label: 'Comprendre', to: '/comprendre' }, { label: 'Les partis politiques', to: '/comprendre/partis' }, { label: p.nom }]} />
      <div className="mise-en-page-laterale">
        <BarreComprendre actif="partis" />
        <div className="parti__principal">
          <header className="carte carte-pad parti__entete">
            <span className="carte-parti__logo carte-parti__logo--grand"><img src={PARTIS[p.id].logo} alt={`Logo ${p.nom}`} /></span>
            <div>
              <p className="surtitre">Parti politique · Présentation</p>
              <h1 className="titre-page">{p.nom}</h1>
              <p>{p.positionnement}</p>
            </div>
            <dl className="parti__faits">
              <div><dt>Création</dt><dd>{p.creation}</dd></div>
              <div><dt>Nom actuel</dt><dd>{p.nomActuel}</dd></div>
              <div><dt>Site officiel</dt><dd><a href={`https://${p.site}`} target="_blank" rel="noopener noreferrer">{p.site} <Icon name="external-link" size={14} /></a></dd></div>
            </dl>
          </header>
          <section aria-labelledby="h-propose">
            <h2 className="titre-section" id="h-propose">Ce que le parti propose</h2>
            <p className="section-intro">Quatre propositions phares, présentées sans commentaire.</p>
            <ul className="grille-phares">
              {p.propositions.map((x) => (
                <li key={x.theme} className="carte carte-pad">
                  <p className="surtitre">{x.theme}</p>
                  <p>{x.texte}</p>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="h-candidature">
            <h2 className="titre-section" id="h-candidature">Sa candidature pour 2027</h2>
            <div className="carte carte-pad parti__candidat">
              <Portrait src={c.photo} taille={72} className="arche" />
              <div>
                <p className="surtitre">{libelleCandidat(c)} 2027</p>
                <strong>{nomComplet(c)}</strong>
                <p>{c.age} ans · {c.fonction}</p>
              </div>
              <Bouton variante="tonal" icone="scale" to={`/candidats/${c.id}`}>Comparer ses propositions</Bouton>
            </div>
          </section>
          <p className="note-tirage"><Icon name="scale" size={16} /> Même structure et même longueur pour chaque parti. VoxPop ne note pas, ne classe pas et ne recommande aucun parti : à toi de te faire ton avis.</p>
        </div>
      </div>
    </Page>
  );
}

