'use client';
// Comprendre: M07 feed, D17/M34 subject, D07/M08 explainer, M22 infographic, D08/M23 glossary,
// D21/M38 parties and party pages. The shorts are in shorts.tsx.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import { Bouton, BoutonPartager, Champ, EnteteSection, FilAriane, Portrait, Puce, Segment, Sources, Vide, Volet } from '../components/ui';
import { CarteShort, CarteVideo } from '../components/cartes';
import { MotDuJour, useMotDuJour } from '../components/MotDuJour';
import { BarreComprendre, teinteSujet } from '../components/BarreComprendre';
import { Lecteur } from '../components/Lecteur';
import { ListeChapitres } from '../components/ListeChapitres';
import { Page } from '../components/layout/Layout';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { useBascule } from '../lib/mouvement';
import { cx, partager, useAncre } from '../lib/utils';
import { pdf } from '../lib/pdf';
import {
  SHORTS, SUJETS_VIDEO, VIDEOS_PAR_ID, duree, dureeLongue, sujetComprendre, sujetDeVideo,
} from '../data/comprendre';
import { chapitresVideo } from '../data/chapitres';
import { sousTitres } from '../data/sousTitres';
import coin56 from '../assets/motifs/debats-coin-56.svg';
import { GLOSSAIRE, GLOSSAIRE_PAR_SLUG, chercherMots } from '../data/glossaire';
import { ICONES_THEMES, PRESENTATIONS_PARTIS, libelleCandidature, presentationParSlug } from '../data/partis';
import { CANDIDATS, CANDIDATS_PAR_ID, PARTIS, ageEtFonction, nomComplet } from '../data/candidats';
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
type FiltreFil = 'tout' | 'videos' | 'lecture';

const LECTURES_FIL = [
  { to: '/infographies/qui-peut-se-presenter', titre: 'Qui peut se présenter ?', detail: 'Infographie, 2 min de lecture', teinte: 'terracotta' },
  { to: '/comprendre/senat/logement-etudiant', titre: 'Vote d’une loi au Sénat', detail: 'Hémicycle de 348 sièges', teinte: 'petrole' },
  { to: '/comprendre/senat', titre: 'Lois votées au Sénat', detail: '6 textes votés, groupe par groupe', teinte: 'terracotta' },
  { to: '/comprendre/partis', titre: 'Les partis politiques', detail: '12 partis présentés', teinte: 'moutarde' },
  { to: '/glossaire', titre: 'Le glossaire', detail: `${GLOSSAIRE.length} mots expliqués simplement`, teinte: 'petrole' },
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
          <span>Décryptage de {dureeLongue(v.duree)}, sous-titré</span>
        </span>
      </span>
    </Link>
  );
}

function FilMobile() {
  const [filtre, setFiltre] = useState<FiltreFil>('tout');
  const videos = filtre !== 'lecture';
  return (
    <Page className="fil-decryptages">
      <div className="puces puces--rail" role="group" aria-label="Filtrer le fil">
        <Puce actif={filtre === 'tout'} onClick={() => setFiltre('tout')}>Tout</Puce>
        <Puce actif={filtre === 'videos'} onClick={() => setFiltre('videos')} icone="circle-play">Vidéos</Puce>
        <Puce actif={filtre === 'lecture'} onClick={() => setFiltre('lecture')} icone="book-open">À lire</Puce>
      </div>

      {videos && (
        <>
          <section aria-labelledby="h-sujets">
            <h2 className="titre-section" id="h-sujets">À regarder, par sujet</h2>
            <p className="fil-decryptages__sous">Toutes les vidéos d’un sujet, dans le bon ordre.</p>
            <ul className="rail rail--sujets">
              {SUJETS_VIDEO.map((s) => {
                const total = (s.videos ?? []).reduce((a, x) => a + (VIDEOS_PAR_ID[x.id]?.duree ?? 0), 0);
                return (
                  <li key={s.id}>
                    <Link href={`/comprendre/${s.id}`} className="tuile-sujet">
                      <img src={coin56.src} alt="" className="tuile-sujet__coin" aria-hidden />
                      <span className={`pastille teinte-${teinteSujet(s.id)}`}><Icon name={s.icone} size={20} /></span>
                      <strong>{s.titre}</strong>
                      <span>{s.compteur}, {Math.round(total / 60)} min</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <VideoUne id="bases-du-scrutin" surtitre="L’élection en 3 chiffres" accroche={'2\u00a0tours, 500\u00a0parrainages, 5\u00a0ans'} />

          <section aria-labelledby="h-shorts-m">
            <h2 className="titre-section" id="h-shorts-m">Shorts</h2>
            <p className="fil-decryptages__sous">Vidéos courtes et sous-titrées.</p>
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
        <section aria-labelledby="h-lectures">
          <h2 className="titre-section" id="h-lectures">À lire</h2>
          <ul className="liste-infographies">
            {LECTURES_FIL.map((x) => (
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

      {filtre !== 'videos' && (
        <Link href="/quiz" className="invite-quiz">
          <span className="invite-quiz__txt">
            <span>Quiz de 10 questions</span>
            <strong>Teste tes connaissances</strong>
            <span>Dix vraies propositions : qui les défend&nbsp;?</span>
          </span>
          <Icon name="arrow-right" size={20} />
        </Link>
      )}

      <MotDuJour />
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
  const bascule = useBascule(`${filtre}-${tri}`);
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
      <div className="mise-en-page-laterale">
        <BarreComprendre actif={s.id} />
        <div className="sujet-comprendre__principal">
          <header className="sujet-entete">
            <span className={`pastille pastille--grande teinte-${teinteSujet(s.id)}`}><Icon name={s.icone} size={26} /></span>
            <p className="surtitre">En vidéo</p>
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

          <ul key={`${filtre}-${tri}`} className={cx('grille-videos', bascule)}>
            {visibles.map((x) => (
              <li key={x.id}><CarteVideo video={x.v} numero={`${x.n}/${liste.length}`} statut={vues[x.id]} /></li>
            ))}
          </ul>

          {shorts.length > 0 && (
            <section aria-labelledby="h-shorts-sujet">
              <EnteteSection titre="Shorts" lien={`/shorts/${shorts[0].id}`} id="h-shorts-sujet" />
              <p className="section-intro">Des vidéos courtes sur le même sujet.</p>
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
  const [panneau, setPanneau] = useState(true);
  const onTemps = useCallback((x: number) => setT(x), []);
  const onLecture = useCallback((enCours: boolean) => enCours && marquerVue(id, 'en-cours'), [id, marquerVue]);

  const chapitres = useMemo(() => chapitresVideo(id), [id]);
  const textes = useMemo(() => sousTitres('decryptages', id), [id]);

  useEffect(() => {
    if (v && t >= v.duree) marquerVue(v.id, 'vue');
  }, [t, v, marquerVue]);

  if (!v) return <Introuvable />;
  const sujet = sujetDeVideo(v.id);
  const suite = (sujet?.videos ?? []).map((x) => x.id).filter((x) => x !== v.id);
  const idx = sujet?.videos?.findIndex((x) => x.id === v.id) ?? 0;
  const aSuivre = [...suite.slice(idx), ...suite.slice(0, idx)].slice(0, 3).map((x) => VIDEOS_PAR_ID[x]);

  return (
    <Page className="decryptage">
      <FilAriane miettes={[{ label: 'Comprendre', to: '/comprendre' }, ...(sujet ? [{ label: sujet.titre, to: `/comprendre/${sujet.id}` }] : []), { label: v.titre }]} />
      <div className="mise-en-page-2col">
        <div className="col-principale">
          <Lecteur
            key={v.id}
            titre={v.titre}
            source={`/videos/decryptages/${v.id}`}
            image={v.image}
            duree={v.duree}
            sousTitres={textes}
            chapitres={chapitres.map((c) => c.secondes)}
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
                <span>Vidéo sous-titrée de {dureeLongue(v.duree)}, mise à jour le {v.misAJour}</span>
              </span>
            </div>
            <div className="actions">
              <BoutonPartager titre={v.titre} />
              <Bouton variante="contour" taille="sm" icone="flag" onClick={() => ouvrir({ type: 'signaler-erreur', contexte: `Décryptage vidéo de ${dureeLongue(v.duree)}`, titre: v.titre })}>Signaler</Bouton>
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
          {panneau ? (
            <section className="carte chapitres" aria-labelledby="h-chapitres">
              <div className="chapitres__entete">
                <h2 className="sous-titre" id="h-chapitres">Chapitres</h2>
                <button type="button" className="btn-icone" aria-label="Masquer les chapitres" onClick={() => setPanneau(false)}><Icon name="x" size={18} /></button>
              </div>
              <ListeChapitres chapitres={chapitres} t={t} aller={(s) => setSeek(s + 0.05 + Math.random() * 0.001)} />
            </section>
          ) : (
            <Bouton variante="contour" icone="list" onClick={() => setPanneau(true)}>Afficher les chapitres</Bouton>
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
            <span><strong>Un mot t’échappe ?</strong><span>Ouvre le glossaire A–Z</span></span>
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
      [20, true, 'Qui peut se présenter à la présidentielle ?'],
      [10, false, 'Infographie VoxPop, 2 min de lecture'],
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
      <p className="surtitre"><Icon name="chart-no-axes-column" size={14} /> Infographie, 2 min de lecture</p>
      <h1 className="titre-page">Qui peut se présenter à la présidentielle ?</h1>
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
        <Bouton variante="contour" icone="download" onClick={telecharger}>PDF (2 Ko)</Bouton>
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
  const bascule = useBascule(lettre);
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
            <Vide titre={`Pas encore de définition pour « ${q} »`} texte="Propose-le : on l’ajoute avec une définition simple et sa source." />
          ) : (
            groupes.map((g) => (
              <section key={`${lettre}-${g}`} className={bascule} aria-label={`Lettre ${g}`}>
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
                        <Volet ouvert={o}>
                          <div className="mot__corps">
                            <p>{m.long}</p>
                            {m.exemple && <p className="bulle-glossaire__ex">Exemple : {m.exemple}</p>}
                            <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="mot__source">
                              <Icon name="library" size={16} /> Source : {m.source.nom} <Icon name="external-link" size={14} />
                            </a>
                          </div>
                        </Volet>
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
            <h2 className="sous-titre">Un mot te manque ?</h2>
            <p className="section-intro">Dis-nous lequel : on l’ajoute avec une définition simple et sa source.</p>
            {propose ? (
              <form
                className="form-mot"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!nouveau.trim()) return;
                  toast('Merci ! On l’ajoute avec une définition et sa source.', 'send');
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

/* ---------- D21 / M38 · Partis ---------- */

export function Partis() {
  return (
    <Page className="partis">
      <div className="mise-en-page-laterale">
        <BarreComprendre actif="partis" />
        <div className="partis__principal">
          <header className="sujet-entete">
            <span className={`pastille pastille--grande teinte-${teinteSujet('partis')}`}><Icon name="flag" size={26} /></span>
            <p className="surtitre">Comprendre</p>
            <h1 className="titre-page">Les partis politiques</h1>
            <p className="sujet-entete__desc">Une présentation courte de 12 partis : leur histoire, ce qu’ils proposent et la candidature qu’ils portent ou soutiennent en 2027. Même mise en page pour tous, classement par ordre alphabétique.</p>
            <ul className="meta-puces">
              <li><Icon name="flag" size={16} /> 12 partis</li>
              <li><Icon name="users" size={16} /> {CANDIDATS.length} candidat·es</li>
              <li><Icon name="list" size={16} /> Ordre alphabétique</li>
              <li><Icon name="clock" size={16} /> Mis à jour le 25 déc.</li>
            </ul>
          </header>
          <ul className="grille-partis">
            {PRESENTATIONS_PARTIS.map((p) => {
              const c = CANDIDATS_PAR_ID[p.candidat];
              return (
                <li key={p.id}>
                  <Link href={`/comprendre/partis/${p.slug}`} className="carte carte-parti">
                    <span className="carte-parti__logo" style={{ background: PARTIS[p.id].logoFond }}><img src={PARTIS[p.id].logo} alt="" loading="lazy" /></span>
                    <span className="carte-parti__corps">
                      <strong className="carte-parti__nom">{p.nom}</strong>
                      <span className="carte-parti__creation">Création : {p.creation}</span>
                      <span className="carte-parti__pos">{p.positionnement}</span>
                      <span className="carte-parti__tags">{p.tags.map((t) => <span key={t} className="etiquette">{t}</span>)}</span>
                      <span className="carte-parti__cand">
                        <Portrait src={c.photo} taille={36} />
                        <span><span>{libelleCandidature(p)}</span><strong>{nomComplet(c)}</strong></span>
                      </span>
                      <span className="carte-parti__voir"><span>Voir la présentation</span> <Icon name="chevron-right" size={16} /></span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="note-tirage"><Icon name="info" size={16} /> Partis qui présentent ou soutiennent une candidature en 2027, par ordre alphabétique. Le programme complet est à lire sur le site officiel de chaque parti.</p>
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
          <header className="carte parti__entete">
            <div className="parti__logo" style={{ background: PARTIS[p.id].logoFond }}><img src={PARTIS[p.id].logo} alt={`Logo ${p.nom}`} /></div>
            <div className="parti__identite">
              <p className="parti__type">Présentation du parti politique</p>
              <h1>{p.nom}</h1>
              <p>{p.positionnement}</p>
            </div>
            <dl className="parti__faits">
              <div><dt>Création</dt><dd>{p.creation}</dd></div>
              <div><dt>Nom actuel</dt><dd>{p.nomActuel}</dd></div>
              <div><dt>Site officiel</dt><dd><a href={`https://${p.site}`} target="_blank" rel="noopener noreferrer"><span>{p.site}</span> <Icon name="external-link" size={16} /></a></dd></div>
            </dl>
          </header>
          <section aria-labelledby="h-propose">
            <h2 className="titre-section" id="h-propose">Ce que le parti propose</h2>
            <p className="section-intro">Quatre propositions phares, présentées sans commentaire.</p>
            <ul className="grille-phares">
              {p.propositions.map((x) => (
                <li key={x.theme} className="carte">
                  <p className="grille-phares__theme"><span><Icon name={ICONES_THEMES[x.theme] ?? 'file-text'} size={20} /></span>{x.theme}</p>
                  <p>{x.texte}</p>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="h-candidature">
            <h2 className="titre-section" id="h-candidature">{p.soutien ? 'Pour la présidentielle de 2027' : 'Sa candidature pour 2027'}</h2>
            {p.soutien && <p className="section-intro">{p.soutien}</p>}
            <div className="carte parti__candidat">
              <img src={c.photo} alt="" width={132} height={146} loading="lazy" className="parti__photo" />
              <div>
                <p>{libelleCandidature(p)}</p>
                <strong>{nomComplet(c)}</strong>
                <p>{ageEtFonction(c)}</p>
              </div>
              <Bouton variante="clair" iconeFin="chevron-right" to={`/candidats/${c.id}`}>Comparer ses propositions</Bouton>
            </div>
          </section>
          <p className="note-tirage"><Icon name="scale" size={16} /> Même structure et même longueur pour chaque parti. VoxPop ne note pas, ne classe pas et ne recommande aucun parti : à toi de te faire ton avis.</p>
        </div>
      </div>
    </Page>
  );
}

