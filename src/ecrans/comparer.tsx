'use client';
// Comparer: D04/M02 themes, D04.x/M02.x theme, D02/M03 comparison, D06/M06 candidate, D05/M04 proposal.
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import {
  Bandeau, Bouton, BoutonGarder, BoutonPartager, Champ, FilAriane, IconeTheme, Portrait, Puce, Segment, Vide, Volet,
} from '../components/ui';
import { CarteCandidat, CarteProposition } from '../components/cartes';
import { BoutonTexteOfficiel, TexteOfficiel } from '../components/DocumentOfficiel';
import { Page, useTitreMobile } from '../components/layout/Layout';
import { useUI } from '../state/ui';
import { garderVisible, useArriveePortrait, useBascule } from '../lib/mouvement';
import { cx, norm, useTirage } from '../lib/utils';
import { CANDIDATS, CANDIDATS_PAR_ID, ageEtFonction, nomComplet, partiDe, type CandidatId } from '../data/candidats';
import { FAMILLES, MISE_A_JOUR, THEMES, THEMES_PAR_ID, descriptionSujet, nbPropositions, nbSujets, trouverSujet, type Sujet, type Theme } from '../data/themes';
import type { Analyse, SourceLien } from '../data/analyses';
import type { PageOfficielle } from '../data/documents';
import { Introuvable } from './divers';

const ORDRE_NOTE = 'L’ordre change à chaque visite pour que personne ne soit toujours en premier.';

/** The documents a proposal or a page is based on, each with its date. */
function ListeSources({ sources, titre, className }: { sources: SourceLien[]; titre: string; className: string }) {
  return (
    <section className={cx('documents', className)}>
      <h2 className="sous-titre"><Icon name="library" size={20} /> {titre}</h2>
      <ul>
        {sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              <span><strong>{s.texte}</strong><span>{s.date[0].toUpperCase() + s.date.slice(1)}</span></span>
              <Icon name="external-link" size={16} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One subject to compare. The theme is given when the list mixes several. */
function LigneSujet({ sujet: s, theme, avecTheme }: { sujet: Sujet; theme: Theme; avecTheme?: boolean }) {
  return (
    <Link href={`/comparer/${theme.id}/${s.id}`} className="ligne-sujet">
      {avecTheme && <span className="pastille"><IconeTheme theme={theme} size={18} /></span>}
      <span className="ligne-sujet__txt">
        <strong>{avecTheme ? `${theme.titre} : ${s.titre}` : s.titre}</strong>
        <span>{descriptionSujet(s)}</span>
      </span>
      <span className="ligne-sujet__compte"><strong>{nbPropositions(s)} propositions</strong> <span>sur {CANDIDATS.length} candidats</span></span>
      <Icon name="chevron-right" size={18} />
    </Link>
  );
}

/* ---------- D04 / M02 · Thèmes ---------- */

export function Themes() {
  const [q, setQ] = useState('');
  const { ordre: candidats, attente } = useTirage(CANDIDATS);
  const resultats = useMemo(() => {
    const n = norm(q.trim());
    if (n.length < 2) return [];
    return THEMES.flatMap((t) =>
      t.sujets
        .filter((s) => norm(`${t.titre} ${s.titre} ${descriptionSujet(s)} ${Object.values(s.propositions).join(' ')}`).includes(n))
        .map((s) => ({ t, s })),
    );
  }, [q]);

  return (
    <Page className="themes">
      <Bandeau page="comparer" titre="Comparer les programmes" className="bandeau--carte-mobile">
        <Champ
          icone="search"
          placeholder="Rechercher : loyer, SMIC, Parcoursup…"
          aria-label="Rechercher un sujet"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          type="search"
          className="themes__recherche"
        />
      </Bandeau>

      {q.trim().length >= 2 ? (
        <section className="carte panneau" aria-labelledby="h-resultats">
          <div className="panneau__entete" aria-live="polite">
            <h2 className="titre-section" id="h-resultats">
              {resultats.length === 0 ? 'Aucun sujet trouvé' : resultats.length === 1 ? '1 sujet trouvé' : `${resultats.length} sujets trouvés`}
            </h2>
          </div>
          {resultats.length ? (
            <ul className="lignes">{resultats.map(({ t, s }) => <li key={s.id}><LigneSujet sujet={s} theme={t} avecTheme /></li>)}</ul>
          ) : (
            <Vide titre="Rien sur ce mot pour l’instant" texte="Essaie : loyer, SMIC, Parcoursup, nucléaire…" />
          )}
        </section>
      ) : (
        <>
          <section className="carte panneau" aria-labelledby="h-themes-tous">
            <div className="panneau__entete">
              <h2 className="titre-section" id="h-themes-tous">Thèmes</h2>
              <p>{THEMES.length} thèmes, {THEMES.reduce((n, t) => n + t.sujets.length, 0)} sujets à comparer</p>
            </div>
            <div className="familles">
              {FAMILLES.map((f) => (
                <section key={f.id} aria-labelledby={`h-${f.id}`}>
                  <h3 id={`h-${f.id}`}>{f.titre}</h3>
                  <ul>
                    {f.themes.map((t) => (
                      <li key={t.id}>
                        <Link href={`/comparer/${t.id}`} className="famille__theme">
                          <span className="famille__picto"><IconeTheme theme={t} /></span>
                          <span className="famille__nom"><strong>{t.titre}</strong><span>{nbSujets(t)}</span></span>
                          <Icon name="chevron-right" size={18} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>
          <section className="carte panneau" aria-labelledby="h-candidats">
            <div className="panneau__entete">
              <h2 className="titre-section" id="h-candidats">Candidats</h2>
              <p><Icon name="shuffle" size={16} /> Même place pour tout le monde, ordre tiré au sort à chaque visite</p>
            </div>
            <ul key={String(attente)} className={cx('grille-candidats', attente)}>
              {candidats.map((c) => (
                <li key={c.id}><CarteCandidat candidat={c} /></li>
              ))}
            </ul>
          </section>
        </>
      )}
    </Page>
  );
}

/* ---------- Sidebar "Choisis un thème" ---------- */

function ListeThemes({ actif }: { actif: string }) {
  return (
    <nav className="carte barre-themes desktop-only" aria-label="Choisis un thème">
      {FAMILLES.map((f) => (
        <div key={f.id}>
          <p className="barre-themes__famille" id={`famille-${f.id}`}>{f.titre}</p>
          <ul aria-labelledby={`famille-${f.id}`}>
            {f.themes.map((t) => (
              <li key={t.id}>
                <Link href={`/comparer/${t.id}`} replace className={cx('choix-theme', t.id === actif && 'choix-theme--actif')} aria-current={t.id === actif ? 'page' : undefined}>
                  <span className="pastille"><IconeTheme theme={t} size={18} /></span>
                  <span className="choix-theme__nom"><strong>{t.titre}</strong></span>
                  <Icon name="chevron-right" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/* ---------- D04.x / M02.x · Thème ---------- */

export function Theme() {
  const { theme: id } = useParams<{ theme: string }>();
  const theme = THEMES_PAR_ID[id as Theme['id']];
  if (!theme) return <Introuvable />;
  return (
    <Page className="theme">
      <FilAriane miettes={[{ label: 'Comparer', to: '/comparer' }, { label: theme.titre }]} />
      <div className="mise-en-page-laterale">
        <ListeThemes actif={theme.id} />
        <article className="carte panneau">
          <Bandeau page="comparer" sujet={theme.id} titre={theme.titre}><p className="theme__intro">{theme.intro}</p></Bandeau>
          <ul className="lignes">
            {theme.sujets.map((s) => <li key={s.id}><LigneSujet sujet={s} theme={theme} /></li>)}
          </ul>
          <p className="panneau__note note-tirage"><Icon name="shuffle" size={16} /> Dans chaque sujet, les {CANDIDATS.length} candidats sont présentés de la même façon, dans un ordre tiré au sort.</p>
        </article>
      </div>
    </Page>
  );
}

/* ---------- D02 / M03 · Comparatif ---------- */

/** officiels: the official texts on this subject, one or two for each candidate who has some. */
export function Comparatif({ officiels }: { officiels: PageOfficielle[] }) {
  const { theme: tid, sujet: sid } = useParams<{ theme: string; sujet: string }>();
  const trouve = trouverSujet(tid, sid);
  const { ordre, attente } = useTirage(CANDIDATS.map((c) => c.id), `${tid}/${sid}`);
  const [info, setInfo] = useState(false);
  const [texte, setTexte] = useState<CandidatId | null>(null);
  const { ouvrir } = useUI();
  if (!trouve) return <Introuvable />;
  const { theme, sujet } = trouve;
  const lien = (id: CandidatId) => `/candidats/${id}/${sujet.id}`;
  const autres = ordre.slice(4);
  // Read one after the other, in the order of the cards
  const pages = ordre.flatMap((id) => officiels.filter((p) => p.candidat === id));
  const aUnTexte = (id: CandidatId) => pages.some((p) => p.candidat === id);

  return (
    <Page className="comparatif">
      <FilAriane miettes={[{ label: 'Comparer', to: '/comparer' }, { label: theme.titre, to: `/comparer/${theme.id}` }, { label: sujet.titre }]} />
      <article className="carte panneau">
        <header className="comparatif__entete">
          <h1 className="titre-page">{sujet.question}</h1>
          <div className="actions desktop-only">
            <BoutonPartager titre={sujet.question} />
            <BoutonGarder id={`/comparer/${theme.id}/${sujet.id}`} />
          </div>
          <nav aria-label="Sujets du thème" className="puces puces--rail">
            {theme.sujets.map((s) => (
              <Puce key={s.id} actif={s.id === sujet.id} to={`/comparer/${theme.id}/${s.id}`} remplace>{s.titre}</Puce>
            ))}
          </nav>
          <div className="comparatif__ordre">
            <p>{CANDIDATS.length} candidats, dans un ordre tiré au sort</p>
            <button type="button" className="btn-icone" style={{ width: 32, height: 32 }} aria-expanded={info} aria-label="Pourquoi cet ordre ?" onClick={() => setInfo(!info)}>
              <Icon name="info" size={18} />
            </button>
            {info && <p className="comparatif__info" role="note">{ORDRE_NOTE}</p>}
          </div>
        </header>

        <ul key={String(attente)} className={cx('grille-props', attente)}>
          {ordre.map((id, i) => (
            <li key={id} className={i >= 4 ? 'desktop-only' : undefined}>
              <CarteProposition candidat={CANDIDATS_PAR_ID[id]} texte={sujet.propositions[id]} lien={lien(id)} compacte officiel={aUnTexte(id) ? () => setTexte(id) : undefined} />
            </li>
          ))}
        </ul>
        <div className="comparatif__autres mobile-only">
          <Bouton
            variante="contour"
            pleine
            icone="users"
            onClick={() => ouvrir({ type: 'autres-candidats', titre: `${theme.titre} : ${sujet.titre.toLowerCase()}`, ids: autres, theme: theme.id, sujet: sujet.id })}
          >
            Voir les {autres.length} autres candidats
          </Bouton>
        </div>
        <p className="panneau__note note-tirage"><Icon name="library" size={16} /> Résumés écrits à partir des documents des candidats, relus le {MISE_A_JOUR}. La source de chaque proposition est dans « Détails ».{ordre.some((id) => sujet.propositions[id] && !aUnTexte(id)) && ' Quand « Texte officiel » manque, nous n’avons que le lien vers la source, souvent un article de presse.'}</p>
      </article>
      {texte && <TexteOfficiel pages={pages} depart={pages.findIndex((p) => p.candidat === texte)} onClose={() => setTexte(null)} />}
    </Page>
  );
}

/* ---------- D06 / M06 · Fiche candidat ---------- */

const pluriel = (n: number) => `${n} proposition${n > 1 ? 's' : ''}`;

type OngletCandidat = 'propositions' | 'sources';

type ThemeCandidat = { t: Theme; props: { s: Theme['sujets'][number]; texte: string }[] };

/** What one theme opens: its proposals, each with a sentence on what it changes. */
function ContenuTheme({ de: { t, props }, candidat, pourToi }: { de: ThemeCandidat; candidat: CandidatId; pourToi: Record<string, string> }) {
  return (
    <div className="themes-fiche__contenu">
      <div className="themes-fiche__intro">
        <p>{t.intro}</p>
        <Link href={`/comparer/${t.id}`} className="themes-fiche__comparer">Comparer les {CANDIDATS.length} candidats <Icon name="arrow-right" size={16} /></Link>
      </div>
      <ul className="themes-fiche__props">
        {props.map(({ s, texte }) => (
          <li key={s.id}>
            <Link href={`/candidats/${candidat}/${s.id}`} className="themes-fiche__prop">
              <span className="surtitre">{s.titre}</span>
              <span className="themes-fiche__texte">{texte}</span>
              {pourToi[s.id] && <span className="themes-fiche__pour-toi">{pourToi[s.id]}</span>}
              <Icon name="chevron-right" size={18} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NomTheme({ de: { t, props } }: { de: ThemeCandidat }) {
  return (
    <>
      <span className="pastille"><IconeTheme theme={t} size={18} /></span>
      <span className="choix-theme__nom"><strong>{t.titre}</strong><span>{pluriel(props.length)}</span></span>
      <Icon name="chevron-right" size={16} />
    </>
  );
}

/** Desktop: every theme on the left, the open one on the right. */
function ThemesACote({ themes, ouvert, choisir, candidat, pourToi }: {
  themes: ThemeCandidat[]; ouvert: ThemeCandidat; choisir: (id: string) => void; candidat: CandidatId; pourToi: Record<string, string>;
}) {
  const liste = useRef<HTMLDivElement>(null);
  const rang = themes.indexOf(ouvert);

  const auClavier = (e: KeyboardEvent) => {
    const n = themes.length;
    const vers = { ArrowDown: (rang + 1) % n, ArrowUp: (rang + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (vers === undefined) return;
    e.preventDefault();
    choisir(themes[vers].t.id);
    (liste.current?.children[vers] as HTMLElement).focus();
  };

  return (
    <div className="themes-cote desktop-only">
      <div ref={liste} className="themes-cote__liste" role="tablist" aria-orientation="vertical" aria-labelledby="h-par-theme" onKeyDown={auClavier}>
        {themes.map((x) => (
          <button
            key={x.t.id}
            type="button"
            role="tab"
            id={`onglet-${x.t.id}`}
            className={cx('choix-theme', x === ouvert && 'choix-theme--actif')}
            aria-selected={x === ouvert}
            aria-controls="panneau-theme"
            tabIndex={x === ouvert ? 0 : -1}
            onClick={() => choisir(x.t.id)}
          >
            <NomTheme de={x} />
          </button>
        ))}
      </div>
      <div key={ouvert.t.id} id="panneau-theme" role="tabpanel" aria-labelledby={`onglet-${ouvert.t.id}`} className="themes-fiche__panneau">
        <ContenuTheme de={ouvert} candidat={candidat} pourToi={pourToi} />
      </div>
    </div>
  );
}

/** pourToi: what each proposal changes, by subject id. Sent by the server page for this candidate only, with the documents used and the pages of them that can be read here. */
export function Candidat({ pourToi, sources, officiels }: { pourToi: Record<string, string>; sources: SourceLien[]; officiels: PageOfficielle[] }) {
  const { id } = useParams<{ id: string }>();
  const c = CANDIDATS_PAR_ID[id as CandidatId];
  const [onglet, setOnglet] = useState<OngletCandidat>('propositions');
  const [themeChoisi, setThemeChoisi] = useState<string | null>(THEMES[0].id);
  const bascule = useBascule(onglet);
  const photo = useRef<HTMLDivElement>(null);
  useArriveePortrait(photo);
  useTitreMobile(c ? nomComplet(c) : undefined);
  if (!c) return <Introuvable />;
  const parti = partiDe(c);
  const parTheme: ThemeCandidat[] = THEMES.map((t) => ({ t, props: t.sujets.filter((s) => s.propositions[c.id]).map((s) => ({ s, texte: s.propositions[c.id]! })) })).filter(({ props }) => props.length);
  const nbProps = parTheme.reduce((n, { props }) => n + props.length, 0);

  return (
    <Page className="candidat">
      <FilAriane miettes={[{ label: 'Comparer', to: '/comparer' }, { label: nomComplet(c) }]} />
      <article className="carte panneau">
        <header className="candidat__entete">
          <div className="candidat__photo" ref={photo}>
            <Portrait src={c.photo} taille={120} className="arche" alt={`Portrait de ${nomComplet(c)}`} />
          </div>
          <div className="candidat__id">
            <h1 className="titre-page">{nomComplet(c)}</h1>
            <p><strong>{parti.nom}</strong><br />{ageEtFonction(c)}</p>
            <span className="etiquette"><Icon name="scale" size={14} /> Même présentation pour tous</span>
          </div>
          <div className="candidat__actions">
            {/* Opens on the theme that is being read */}
            <BoutonTexteOfficiel
              pages={officiels}
              depart={Math.max(0, officiels.findIndex((p) => THEMES.find((t) => t.id === themeChoisi)?.sujets.some((s) => s.id === p.sujet)))}
              label="Voir ses textes officiels"
              variante="tonal"
            />
            <span className="desktop-only"><BoutonPartager titre={nomComplet(c)} /></span>
          </div>
        </header>

        <div className="candidat__barre">
          <Segment
            label="Sections de la fiche"
            className="candidat__onglets"
            valeur={onglet}
            onChange={setOnglet}
            options={[
              { v: 'propositions', label: 'Propositions' },
              { v: 'sources', label: `Sources (${sources.length})` },
            ]}
          />
          <p>{nbProps} propositions sur {parTheme.length} thèmes</p>
        </div>

        <div key={onglet} className={bascule}>
          {onglet === 'propositions' && (
            <section aria-labelledby="h-par-theme">
              <h2 className="sr-only" id="h-par-theme">Propositions par thème</h2>
              {/* Desktop always shows one theme. On phones and tablets the list is an accordion: every theme can be closed. */}
              {parTheme.length > 0 && (
                <ThemesACote themes={parTheme} ouvert={parTheme.find(({ t }) => t.id === themeChoisi) ?? parTheme[0]} choisir={setThemeChoisi} candidat={c.id} pourToi={pourToi} />
              )}
              <ul className="themes-fiche mobile-only">
                {parTheme.map((x) => {
                  const { id: theme } = x.t;
                  const ouvert = themeChoisi === theme;
                  return (
                    <li key={theme}>
                      <h3>
                        <button
                          type="button"
                          id={`titre-${theme}`}
                          className="choix-theme"
                          aria-expanded={ouvert}
                          aria-controls={`contenu-${theme}`}
                          onClick={(e) => {
                            const bouton = e.currentTarget;
                            setThemeChoisi(ouvert ? null : theme);
                            // The panel above may close: keep the pressed button in view.
                            garderVisible(bouton);
                          }}
                        >
                          <NomTheme de={x} />
                        </button>
                      </h3>
                      <Volet ouvert={ouvert} id={`contenu-${theme}`} role="region" aria-labelledby={`titre-${theme}`}>
                        <div className="themes-fiche__panneau"><ContenuTheme de={x} candidat={c.id} pourToi={pourToi} /></div>
                      </Volet>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {onglet === 'sources' && (
            <>
              <ListeSources sources={sources} titre="Documents utilisés pour cette fiche" className="panneau__section" />
              <p className="panneau__note note-tirage"><Icon name="info" size={16} /> <span>Fiche relue le {MISE_A_JOUR}. Un programme peut changer jusqu’au vote. <Link href="/methode#propositions">Comment nous résumons les propositions</Link></span></p>
            </>
          )}
        </div>
      </article>
    </Page>
  );
}

/* ---------- D05 / M04 · Fiche proposition ---------- */

/** The analysis comes from the server page: all of them together are too heavy for the browser. */
export function Proposition({ analyse: a, officiels }: { analyse: Analyse | null; officiels: PageOfficielle[] }) {
  const { id, sujet: sid } = useParams<{ id: string; sujet: string }>();
  const c = CANDIDATS_PAR_ID[id as CandidatId];
  const theme = THEMES.find((t) => t.sujets.some((s) => s.id === sid));
  const sujet = theme?.sujets.find((s) => s.id === sid);
  const texte = sujet?.propositions[id as CandidatId];
  const { ordre, attente } = useTirage(
    theme ? theme.sujets.flatMap((s) => CANDIDATS.filter((x) => x.id !== id && s.propositions[x.id]).map((x) => ({ x, s }))) : [],
    `${id}/${sid}`,
  );
  // The same subject first: that is what the reader is comparing
  const autres = [...ordre.filter((x) => x.s.id === sid), ...ordre.filter((x) => x.s.id !== sid)].slice(0, 3);
  if (!c || !theme || !sujet || !texte) return <Introuvable />;
  const parti = partiDe(c);

  return (
    <Page className="proposition">
      <FilAriane miettes={[{ label: 'Comparer', to: '/comparer' }, { label: theme.titre, to: `/comparer/${theme.id}` }, { label: nomComplet(c) }]} />
      <div className="mise-en-page-2col">
        <article className="carte panneau panneau--fiche">
          <header className="panneau__section">
            <div className="proposition__qui">
              <Portrait src={c.photo} taille={36} />
              <span>{nomComplet(c)}</span>
              <span className="etiquette"><IconeTheme theme={theme} size={14} /> {theme.titre}</span>
            </div>
            <h1 className="titre-page">{texte.replace(/\.$/, '')}</h1>
            <BoutonTexteOfficiel pages={officiels} variante="tonal" className="proposition__officiel" />
          </header>

          {a ? (
            <>
              <section className="panneau__section panneau__reponse">
                <h2><Icon name="user-round" size={20} /> Ce que ça change pour toi</h2>
                <p>{a.pourToi}</p>
              </section>
              <div className="panneau__section panneau__duo">
                <section>
                  <h2><Icon name="circle-check" size={20} fill="var(--ic-sauge)" /> Avantages</h2>
                  <ul>{a.avantages.map((x) => <li key={x}>{x}</li>)}</ul>
                </section>
                <section>
                  <h2><Icon name="circle-alert" size={20} fill="var(--ic-moutarde)" /> Limites</h2>
                  <ul>{a.limites.map((x) => <li key={x}>{x}</li>)}</ul>
                </section>
                <p className="note-tirage"><Icon name="scale" size={16} /> Deux avantages et deux limites pour chaque proposition. Ce sont des arguments du débat, pas l’avis de VoxPop.</p>
              </div>
              <div className={cx('panneau__section', a.repere && 'panneau__duo')}>
                <section>
                  <h2><Icon name="history" size={20} /> Déjà fait ailleurs ?</h2>
                  <p>{a.ailleurs}</p>
                </section>
                {a.repere && (
                  <section>
                    <h2><Icon name="chart-no-axes-column" size={20} /> Le chiffre à connaître</h2>
                    <p>{a.repere.texte}</p>
                    <a href={a.repere.url} target="_blank" rel="noopener noreferrer" className="lien-discret">Source : {a.repere.source} <Icon name="external-link" size={14} /></a>
                  </section>
                )}
              </div>
              <section className="panneau__section proposition__cout">
                <h2><Icon name="wallet" size={20} /> Effet sur les comptes</h2>
                <span className="etiquette">{a.cout}</span>
              </section>
            </>
          ) : (
            <section className="panneau__section">
              <h2><Icon name="file-text" size={20} /> Analyse en préparation</h2>
              <p>
                La rédaction résume pour chaque proposition ce qu’elle change pour toi, ses avantages, ses limites et son coût, à partir des documents officiels. Celle-ci arrive bientôt : en attendant, la proposition est citée telle qu’elle figure au programme.
              </p>
            </section>
          )}
        </article>

        <aside className="col-laterale">
          <div className="proposition__actions-mobile mobile-only">
            {a && <ListeSources sources={a.sources} titre="D’où vient cette proposition ?" className="carte carte-pad" />}
            <Bouton pleine icone="scale" to={`/comparer/${theme.id}/${sujet.id}`}>Comparer avec les autres candidats</Bouton>
            <Bouton variante="contour" pleine to={`/candidats/${c.id}`}>Voir sa fiche complète</Bouton>
          </div>
          <section className="carte carte-pad proposition__candidat desktop-only">
            <div className="proposition__candidat-haut">
              <Portrait src={c.photo} taille={56} className="arche" />
              <div>
                <strong>{nomComplet(c)}</strong>
                <p>{parti.nom}<br />{ageEtFonction(c)}</p>
              </div>
            </div>
            <Bouton variante="tonal" pleine to={`/candidats/${c.id}`}>Voir sa fiche complète</Bouton>
          </section>
          <section className="carte carte-pad desktop-only">
            <h2 className="sous-titre">Ce que d’autres proposent</h2>
            <ul key={String(attente)} className={cx('autres-theme', attente)}>
              {autres.map(({ x, s }) => (
                <li key={x.id + s.id}>
                  <Link href={`/candidats/${x.id}/${s.id}`}>
                    <Portrait src={x.photo} taille={32} />
                    <span>{s.propositions[x.id]}</span>
                    <Icon name="chevron-right" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
            <Bouton pleine icone="scale" to={`/comparer/${theme.id}/${sujet.id}`}>Comparer avec les autres candidats</Bouton>
          </section>
          {a && <ListeSources sources={a.sources} titre="D’où vient cette proposition ?" className="carte carte-pad desktop-only" />}
        </aside>
      </div>
    </Page>
  );
}
