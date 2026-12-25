'use client';
// Comparer: D04/M02 themes, D04.x/M02.x theme, D02/M03 comparison, D06/M06 candidate, D05/M04 proposal.
import { useEffect, useMemo, useRef, useState, ViewTransition, type KeyboardEvent } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import {
  Bandeau, Bouton, BoutonGarder, BoutonPartager, CarteFamille, Champ, FilAriane, IconeTheme, Portrait, Puce, Segment, Vide, Volet,
} from '../components/ui';
import { CarteCandidat, CarteProposition } from '../components/cartes';
import { Page, useTitreMobile } from '../components/layout/Layout';
import { useUI } from '../state/ui';
import { garderVisible, useBascule } from '../lib/mouvement';
import { cx, norm, useTirage } from '../lib/utils';
import { CANDIDATS, CANDIDATS_PAR_ID, ageEtFonction, nomComplet, partiDe, type CandidatId } from '../data/candidats';
import { FAMILLES, MISE_A_JOUR, THEMES, THEMES_PAR_ID, descriptionSujet, nbPropositions, nbSujets, trouverSujet, type Theme } from '../data/themes';
import type { Analyse, SourceLien } from '../data/analyses';
import { Introuvable } from './divers';

const ORDRE_NOTE = 'L’ordre change à chaque visite pour que personne ne soit toujours en premier.';

/** The documents a proposal or a page is based on, each with its date. */
function ListeSources({ sources, titre = 'Sources', className }: { sources: SourceLien[]; titre?: string; className?: string }) {
  return (
    <section className={cx('carte carte-pad liste-sources', className)}>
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
      <Bandeau titre="Comparer les programmes" intro="Choisis un sujet : tous les candidats sont présentés de la même façon." motif="climat" className="desktop-only" />
      <p className="mobile-only themes__intro">Choisis un sujet : tous les candidats sont présentés de la même façon.</p>

      <div className="themes__recherche">
        <Champ
          icone="search"
          placeholder="Rechercher : loyer, SMIC, Parcoursup…"
          aria-label="Rechercher un sujet"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          type="search"
        />
        <p className="note-tirage"><Icon name="shuffle" size={16} /> Ordre tiré au sort à chaque visite</p>
      </div>

      {q.trim().length >= 2 ? (
        <section aria-live="polite">
          <h2 className="titre-section">{resultats.length} sujet{resultats.length > 1 ? 's' : ''} pour « {q} »</h2>
          {resultats.length ? (
            <ul className="carte liste-liens themes__resultats">
              {resultats.map(({ t, s }) => (
                <li key={s.id}>
                  <Link href={`/comparer/${t.id}/${s.id}`} className="liste-liens__item">
                    <span className="pastille"><IconeTheme theme={t} size={18} /></span>
                    <span className="liste-liens__txt"><strong>{t.titre} : {s.titre}</strong><span>{descriptionSujet(s)}</span></span>
                    <Icon name="chevron-right" size={18} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Vide titre="Aucun sujet trouvé" texte="Essaie : loyer, SMIC, Parcoursup, nucléaire…" />
          )}
        </section>
      ) : (
        <>
          <section aria-labelledby="h-themes-tous">
            <div className="themes__entete">
              <h2 className="titre-section" id="h-themes-tous">Thèmes</h2>
              <p>{THEMES.length} thèmes, {THEMES.reduce((n, t) => n + t.sujets.length, 0)} sujets à comparer</p>
            </div>
            <ul className="familles">
              {FAMILLES.map((f) => (
                <li key={f.id}><CarteFamille titre={f.titre} themes={f.themes} /></li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="h-candidats">
            <div className="themes__entete">
              <h2 className="titre-section" id="h-candidats">Candidats</h2>
              <p>Même photo, même format, même place pour tout le monde.<span className="desktop-only"> L’ordre change à chaque visite.</span></p>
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
      <p className="barre-themes__titre">Choisis un thème</p>
      {FAMILLES.map((f) => (
        <div key={f.id}>
          <p className="barre-themes__famille" id={`famille-${f.id}`}>{f.titre}</p>
          <ul aria-labelledby={`famille-${f.id}`}>
            {f.themes.map((t) => (
              <li key={t.id}>
                <Link href={`/comparer/${t.id}`} className={cx('barre-themes__item', t.id === actif && 'barre-themes__item--actif')} aria-current={t.id === actif ? 'page' : undefined}>
                  <IconeTheme theme={t} />
                  <strong>{t.titre}</strong>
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
        <div className="theme__principal">
          <header className="theme__entete">
            <span className="carte-theme__picto"><IconeTheme theme={theme} size={22} /></span>
            <h1 className="titre-page">{theme.titre}</h1>
            <p>{theme.intro}</p>
            <span className="etiquette">{nbSujets(theme)} à comparer</span>
          </header>
          <ul className="theme__sujets">
            {theme.sujets.map((s) => (
              <li key={s.id}>
                <Link href={`/comparer/${theme.id}/${s.id}`} className="carte carte-sujet">
                  <span className="carte-sujet__txt">
                    <strong>{s.titre}</strong>
                    <span>{descriptionSujet(s)}</span>
                    <span className="carte-sujet__compte"><Icon name="users" size={14} /> {nbPropositions(s)} propositions sur {CANDIDATS.length} candidats</span>
                  </span>
                  <span className="btn btn--tonal btn--sm">Comparer <Icon name="arrow-right" size={16} /></span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="note-tirage"><Icon name="shuffle" size={16} /> Dans chaque sujet, les {CANDIDATS.length} candidats sont présentés de la même façon, dans un ordre tiré au sort.</p>
        </div>
      </div>
    </Page>
  );
}

/* ---------- D02 / M03 · Comparatif ---------- */

export function Comparatif() {
  const { theme: tid, sujet: sid } = useParams<{ theme: string; sujet: string }>();
  const trouve = trouverSujet(tid, sid);
  const { ordre, attente } = useTirage(CANDIDATS.map((c) => c.id), `${tid}/${sid}`);
  const [info, setInfo] = useState(false);
  const { ouvrir } = useUI();
  if (!trouve) return <Introuvable />;
  const { theme, sujet } = trouve;
  const lien = (id: CandidatId) => `/candidats/${id}/${sujet.id}`;
  const autres = ordre.slice(4);

  return (
    <Page className="comparatif">
      <FilAriane miettes={[{ label: 'Comparer', to: '/comparer' }, { label: theme.titre, to: `/comparer/${theme.id}` }, { label: sujet.titre }]} />
      <div className="comparatif__entete">
        <h1 className="titre-page">{sujet.question}</h1>
        <div className="actions desktop-only">
          <BoutonPartager titre={sujet.question} />
          <BoutonGarder id={`/comparer/${theme.id}/${sujet.id}`} />
        </div>
      </div>
      <nav aria-label="Sujets du thème" className="puces puces--rail">
        {theme.sujets.map((s) => (
          <Puce key={s.id} actif={s.id === sujet.id} to={`/comparer/${theme.id}/${s.id}`}>{s.titre}</Puce>
        ))}
      </nav>
      <div className="comparatif__ordre">
        <p>{CANDIDATS.length} candidats, dans un ordre tiré au sort</p>
        <button type="button" className="btn-icone" style={{ width: 32, height: 32 }} aria-expanded={info} aria-label="Pourquoi cet ordre ?" onClick={() => setInfo(!info)}>
          <Icon name="info" size={18} />
        </button>
        {info && <p className="comparatif__info" role="note">{ORDRE_NOTE}</p>}
      </div>

      <ul key={String(attente)} className={cx('grille-props', attente)}>
        {ordre.map((id, i) => (
          <li key={id} className={i >= 4 ? 'desktop-only' : undefined}>
            <CarteProposition candidat={CANDIDATS_PAR_ID[id]} texte={sujet.propositions[id]} lien={lien(id)} compacte />
          </li>
        ))}
      </ul>
      <Bouton
        variante="contour"
        className="mobile-only"
        pleine
        icone="users"
        onClick={() => ouvrir({ type: 'autres-candidats', titre: `${theme.titre} : ${sujet.titre.toLowerCase()}`, ids: autres, theme: theme.id, sujet: sujet.id })}
      >
        Voir les {autres.length} autres candidats
      </Bouton>
      <p className="note-tirage"><Icon name="library" size={16} /> Résumés écrits à partir des documents des candidats, relus le {MISE_A_JOUR}. La source de chaque proposition est dans « Détails ».</p>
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
              <span className="themes-fiche__details">Détails <Icon name="chevron-right" size={16} /></span>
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
      <span className="themes-fiche__picto"><IconeTheme theme={t} /></span>
      <span className="themes-fiche__nom"><strong>{t.titre}</strong><span>{pluriel(props.length)}</span></span>
      <Icon name="chevron-right" size={18} className="themes-fiche__fleche" />
    </>
  );
}

/** Desktop: the panel sets the height, the themes scroll next to it however many there are. */
function ThemesACote({ themes, ouvert, choisir, candidat, pourToi }: {
  themes: ThemeCandidat[]; ouvert: ThemeCandidat; choisir: (id: string) => void; candidat: CandidatId; pourToi: Record<string, string>;
}) {
  const liste = useRef<HTMLDivElement>(null);
  const rang = themes.indexOf(ouvert);

  // The list fades on the side where themes are still hidden
  useEffect(() => {
    const l = liste.current;
    if (!l) return;
    const maj = () => {
      l.toggleAttribute('data-avant', l.scrollTop > 4);
      l.toggleAttribute('data-apres', l.scrollTop + l.clientHeight < l.scrollHeight - 4);
    };
    maj();
    const r = new ResizeObserver(maj);
    r.observe(l);
    l.addEventListener('scroll', maj, { passive: true });
    return () => { r.disconnect(); l.removeEventListener('scroll', maj); };
  }, []);

  // Keep the open theme clear of the faded edges, once the panel has its new height
  useEffect(() => {
    const l = liste.current;
    const onglet = l?.children[rang] as HTMLElement | undefined;
    if (!l || !onglet) return;
    const marge = 44;
    const max = onglet.offsetTop - marge;
    const min = onglet.offsetTop + onglet.offsetHeight + marge - l.clientHeight;
    if (l.scrollTop > max) l.scrollTo({ top: max, behavior: 'smooth' });
    else if (l.scrollTop < min) l.scrollTo({ top: min, behavior: 'smooth' });
  }, [rang]);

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
      <div className="themes-cote__cadre">
        <div ref={liste} className="themes-cote__liste" role="tablist" aria-orientation="vertical" aria-labelledby="h-par-theme" onKeyDown={auClavier}>
          {themes.map((x) => (
            <button
              key={x.t.id}
              type="button"
              role="tab"
              id={`onglet-${x.t.id}`}
              className="themes-fiche__onglet"
              aria-selected={x === ouvert}
              aria-controls="panneau-theme"
              tabIndex={x === ouvert ? 0 : -1}
              onClick={() => choisir(x.t.id)}
            >
              <NomTheme de={x} />
            </button>
          ))}
        </div>
      </div>
      <div
        key={ouvert.t.id}
        id="panneau-theme"
        role="tabpanel"
        aria-labelledby={`onglet-${ouvert.t.id}`}
        className={cx('themes-fiche__panneau', rang === 0 && 'themes-fiche__panneau--premier', rang === themes.length - 1 && 'themes-fiche__panneau--dernier')}
      >
        <ContenuTheme de={ouvert} candidat={candidat} pourToi={pourToi} />
      </div>
    </div>
  );
}

/** pourToi: what each proposal changes, by subject id. Sent by the server page for this candidate only, with the documents used. */
export function Candidat({ pourToi, sources }: { pourToi: Record<string, string>; sources: SourceLien[] }) {
  const { id } = useParams<{ id: string }>();
  const c = CANDIDATS_PAR_ID[id as CandidatId];
  const [onglet, setOnglet] = useState<OngletCandidat>('propositions');
  const [themeChoisi, setThemeChoisi] = useState<string | null>(THEMES[0].id);
  const bascule = useBascule(onglet);
  useTitreMobile(c ? nomComplet(c) : undefined);
  if (!c) return <Introuvable />;
  const parti = partiDe(c);
  const parTheme: ThemeCandidat[] = THEMES.map((t) => ({ t, props: t.sujets.filter((s) => s.propositions[c.id]).map((s) => ({ s, texte: s.propositions[c.id]! })) })).filter(({ props }) => props.length);
  const nbProps = parTheme.reduce((n, { props }) => n + props.length, 0);

  return (
    <Page className="candidat">
      <FilAriane miettes={[{ label: 'Comparer', to: '/comparer' }, { label: nomComplet(c) }]} />
      <header className="carte candidat__entete">
        <div className="candidat__photo">
          <ViewTransition name={`portrait-${c.id}`} share="portrait" default="none">
            <Portrait src={c.photo} taille={120} className="arche" alt={`Portrait de ${nomComplet(c)}`} />
          </ViewTransition>
        </div>
        <div className="candidat__id">
          <h1 className="titre-page">{nomComplet(c)}</h1>
          <p>{parti.nom}<br />{ageEtFonction(c)}</p>
          <div className="candidat__badges">
            <span className="etiquette"><Icon name="scale" size={14} /> Même présentation pour tous</span>
          </div>
        </div>
        <span className="candidat__partager desktop-only"><BoutonPartager titre={nomComplet(c)} /></span>
      </header>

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
      <div key={onglet} className={cx('candidat__corps', bascule)}>
        {onglet === 'propositions' && (
          <section aria-labelledby="h-par-theme">
            <div className="entete-section">
              <h2 className="titre-section" id="h-par-theme">Propositions par thème</h2>
              <p className="themes-fiche__total">{nbProps} propositions<span className="desktop-only"> sur {parTheme.length} thèmes</span></p>
            </div>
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
                        className="themes-fiche__onglet"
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
            <ListeSources sources={sources} titre="Documents utilisés pour cette fiche" />
            <p className="note-tirage"><Icon name="info" size={16} /> Fiche relue le {MISE_A_JOUR}. Un programme peut changer jusqu’au vote. <Link href="/methode#propositions">Comment nous résumons les propositions</Link></p>
          </>
        )}
      </div>
    </Page>
  );
}

/* ---------- D05 / M04 · Fiche proposition ---------- */

/** The analysis comes from the server page: all of them together are too heavy for the browser. */
export function Proposition({ analyse: a }: { analyse: Analyse | null }) {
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
        <div className="col-principale">
          <div className="proposition__qui">
            <Portrait src={c.photo} taille={32} />
            <span>{nomComplet(c)}</span>
            <span className="etiquette"><IconeTheme theme={theme} size={14} /> {theme.titre}</span>
          </div>
          <h1 className="titre-page">{texte.replace(/\.$/, '')}</h1>

          {a ? (
            <>
              <section className="carte carte-pad bloc-info">
                <h2><Icon name="user-round" size={20} /> Ce que ça change pour toi</h2>
                <p>{a.pourToi}</p>
              </section>
              <section className="carte carte-pad bloc-info bloc-info--libre">
                <h2><Icon name="history" size={20} /> Déjà fait ailleurs ?</h2>
                <p>{a.ailleurs}</p>
              </section>
              <div className="pour-contre">
                <section className="carte carte-pad">
                  <h2><Icon name="circle-check" size={20} fill="var(--verdict-vrai)" /> Avantages</h2>
                  <ul>{a.avantages.map((x) => <li key={x}>{x}</li>)}</ul>
                </section>
                <section className="carte carte-pad">
                  <h2><Icon name="circle-alert" size={20} fill="var(--verdict-imprecis)" /> Limites</h2>
                  <ul>{a.limites.map((x) => <li key={x}>{x}</li>)}</ul>
                </section>
              </div>
              <p className="note-tirage proposition__note"><Icon name="scale" size={16} /> Deux avantages et deux limites pour chaque proposition. Ce sont des arguments du débat, pas l’avis de VoxPop.</p>
              <div className="proposition__cout">
                <span><Icon name="wallet" size={20} /> Effet sur les comptes</span>
                <span className="etiquette">{a.cout}</span>
              </div>
              {a.repere && (
                <section className="carte carte-pad bloc-info proposition__repere">
                  <h2><Icon name="chart-no-axes-column" size={20} /> Le chiffre à connaître</h2>
                  <p>{a.repere.texte}</p>
                  <a href={a.repere.url} target="_blank" rel="noopener noreferrer">Source : {a.repere.source} <Icon name="external-link" size={14} /></a>
                </section>
              )}
            </>
          ) : (
            <section className="carte carte-pad bloc-info">
              <h2><Icon name="file-text" size={20} /> Analyse en préparation</h2>
              <p>
                La rédaction résume pour chaque proposition ce qu’elle change pour toi, ses avantages, ses limites et son coût, à partir des documents officiels. Celle-ci arrive bientôt : en attendant, la proposition est citée telle qu’elle figure au programme.
              </p>
            </section>
          )}
        </div>

        <aside className="col-laterale">
          <div className="proposition__actions-mobile mobile-only">
            {a && <ListeSources sources={a.sources} titre="D’où vient cette proposition ?" />}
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
          {a && <ListeSources sources={a.sources} titre="D’où vient cette proposition ?" className="desktop-only" />}
        </aside>
      </div>
    </Page>
  );
}
