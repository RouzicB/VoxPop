'use client';
// Comparer: D04/M02 themes, D04.x/M02.x theme, D02/M03 comparison, D06/M06 candidate, D05/M04 proposal.
import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import {
  Bandeau, Bouton, BoutonGarder, BoutonPartager, CarteTheme, Champ, FilAriane, Portrait, Puce, Segment, Sources, Vide,
} from '../components/ui';
import { CarteCandidat, CarteProposition } from '../components/cartes';
import { Page, useTitreMobile } from '../components/layout/Layout';
import { useUI } from '../state/ui';
import { cx, norm, useEcranLarge, useTirage } from '../lib/utils';
import { CANDIDATS, CANDIDATS_PAR_ID, nomComplet, partiDe, type CandidatId } from '../data/candidats';
import { THEMES, THEMES_PAR_ID, descriptionSujet, nbPropositions, trouverSujet, type Theme } from '../data/themes';
import { fiche } from '../data/fiches';
import { DIRECT, REPLAYS } from '../data/debats';
import { Introuvable } from './divers';

const ORDRE_NOTE = 'L’ordre change à chaque visite pour que personne ne soit toujours en premier.';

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
          placeholder="Rechercher : loyer, bourse, stage…"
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
                    <span className={`pastille teinte-${t.teinte}`}><Icon name={t.icone} size={18} /></span>
                    <span className="liste-liens__txt"><strong>{t.titre} : {s.titre}</strong><span>{descriptionSujet(s)}</span></span>
                    <Icon name="chevron-right" size={18} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Vide titre="Aucun sujet trouvé" texte="Essaie : loyer, bourse, stage, climat, Erasmus…" />
          )}
        </section>
      ) : (
        <>
          <section aria-labelledby="h-themes-tous">
            <h2 className="titre-section themes__h" id="h-themes-tous">Thèmes</h2>
            <ul className="grille-themes">
              {THEMES.map((t) => (
                <li key={t.id}>
                  <CarteTheme to={`/comparer/${t.id}`} titre={t.titre} icone={t.icone} teinte={t.teinte} sousTitre={<>4 sujets<span className="desktop-only"> à comparer</span></>} />
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="h-candidats">
            <div className="themes__cand-entete">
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
    <nav className="carte barre-laterale desktop-only" aria-label="Choisis un thème">
      <p className="barre-laterale__titre">Choisis un thème</p>
      <ul>
        {THEMES.map((t) => (
          <li key={t.id}>
            <Link href={`/comparer/${t.id}`} className={cx('barre-laterale__item', t.id === actif && 'barre-laterale__item--actif')} aria-current={t.id === actif ? 'page' : undefined}>
              <span className={`pastille teinte-${t.teinte}`}><Icon name={t.icone} size={18} /></span>
              <span className="barre-laterale__txt"><strong>{t.titre}</strong><span>4 sujets</span></span>
              <Icon name="chevron-right" size={18} className="barre-laterale__chevron" />
            </Link>
          </li>
        ))}
      </ul>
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
          <header className={`theme__entete teinte-${theme.teinte}`}>
            <span className="carte-theme__picto"><Icon name={theme.icone} size={22} /></span>
            <h1 className="titre-page">{theme.titre}</h1>
            <p>{theme.intro}</p>
            <span className="etiquette">4 sujets à comparer</span>
          </header>
          <ul className="theme__sujets">
            {theme.sujets.map((s) => (
              <li key={s.id}>
                <Link href={`/comparer/${theme.id}/${s.id}`} className="carte carte-sujet">
                  <span className="carte-sujet__txt">
                    <strong>{s.titre}</strong>
                    <span>{descriptionSujet(s)}</span>
                    <span className="carte-sujet__compte"><Icon name="users" size={14} /> {nbPropositions(s)} propositions</span>
                  </span>
                  <span className="btn btn--tonal btn--sm">Comparer <Icon name="arrow-right" size={16} /></span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="note-tirage"><Icon name="shuffle" size={16} /> Dans chaque sujet, les 12 candidats sont présentés de la même façon, dans un ordre tiré au sort.</p>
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
        <p>12 candidats, dans un ordre tiré au sort</p>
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
        onClick={() => ouvrir({ type: 'autres-candidats', titre: `${theme.titre} · ${sujet.titre.toLowerCase()}`, ids: autres, theme: theme.id, sujet: sujet.id })}
      >
        Voir les {autres.length} autres candidats
      </Bouton>
      <Sources texte="Programmes officiels, mis à jour le 18 oct." url="https://www.conseil-constitutionnel.fr" />
    </Page>
  );
}

/* ---------- D06 / M06 · Fiche candidat ---------- */

type OngletCandidat = 'propositions' | 'debats' | 'temps';

export function Candidat() {
  const { id } = useParams<{ id: string }>();
  const c = CANDIDATS_PAR_ID[id as CandidatId];
  const [onglet, setOnglet] = useState<OngletCandidat>('propositions');
  const [themeOuvert, setThemeOuvert] = useState<string | null>(null);
  const grand = useEcranLarge();
  useTitreMobile(c ? nomComplet(c) : undefined);
  if (!c) return <Introuvable />;
  const parti = partiDe(c);
  const parTheme = THEMES.map((t) => ({ t, props: t.sujets.filter((s) => s.propositions[c.id]).map((s) => ({ s, texte: s.propositions[c.id]! })) }));
  const debats = [
    ...(DIRECT.intervenants.some((x) => x.candidat === c.id) ? [{ titre: `Débat · ${DIRECT.titre}`, detail: 'En direct maintenant', to: '/debats/direct', minutes: DIRECT.intervenants.find((x) => x.candidat === c.id)!.minutes, live: true }] : []),
    ...REPLAYS.filter((r) => r.intervenants.some((x) => x.candidat === c.id)).map((r) => ({ titre: `Débat · ${r.titre}`, detail: `Replay du ${r.date}`, to: `/debats/replays/${r.id}`, minutes: r.intervenants.find((x) => x.candidat === c.id)!.minutes, live: false })),
  ];
  const refuse = DIRECT.refus.includes(c.id);
  const totalMin = Math.round(c.tempsDeParole / 60);
  const moyenne = Math.round(CANDIDATS.reduce((a, x) => a + x.tempsDeParole, 0) / CANDIDATS.length / 60);
  const max = Math.max(...CANDIDATS.map((x) => x.tempsDeParole));

  return (
    <Page className="candidat">
      <FilAriane miettes={[{ label: 'Comparer', to: '/comparer' }, { label: nomComplet(c) }]} />
      <header className="carte candidat__entete">
        <div className="candidat__photo">
          <Portrait src={c.photo} taille={120} className="arche" alt={`Portrait de ${nomComplet(c)}`} />
        </div>
        <div className="candidat__id">
          <h1 className="titre-page">{nomComplet(c)}</h1>
          <p>{parti.nom} · {c.age} ans · {c.fonction}</p>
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
          { v: 'debats', label: 'Débats' },
          { v: 'temps', label: grand ? 'Temps de parole' : 'Temps' },
        ]}
      />
      <div className="mise-en-page-2col candidat__corps">
        <div className="col-principale">
          {onglet === 'propositions' && (
            <section aria-labelledby="h-par-theme">
              <h2 className="titre-section" id="h-par-theme">Propositions par thème</h2>
              <ul className="carte liste-liens liste-themes-candidat mobile-only">
                {parTheme.filter(({ props }) => props.length).map(({ t, props }) => (
                  <li key={t.id}>
                    <button type="button" className="liste-liens__item" aria-expanded={themeOuvert === t.id} onClick={() => setThemeOuvert(themeOuvert === t.id ? null : t.id)}>
                      <span className={`pastille teinte-${t.teinte}`}><Icon name={t.icone} size={20} /></span>
                      <span className="liste-liens__txt"><strong>{t.titre}</strong><span>{props.length} proposition{props.length > 1 ? 's' : ''}</span></span>
                      <Icon name="chevron-right" size={18} />
                    </button>
                  </li>
                ))}
              </ul>
              <ul className="grille-themes grille-themes--2 desktop-only">
                {parTheme.filter(({ props }) => props.length).map(({ t, props }) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      className={cx('carte-theme', `teinte-${t.teinte}`, themeOuvert === t.id && 'carte-theme--ouverte')}
                      aria-expanded={themeOuvert === t.id}
                      onClick={() => setThemeOuvert(themeOuvert === t.id ? null : t.id)}
                    >
                      <span className="carte-theme__picto"><Icon name={t.icone} size={20} /></span>
                      <span className="carte-theme__titre">{t.titre}</span>
                      <span className="carte-theme__sous">{props.length} proposition{props.length > 1 ? 's' : ''}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {themeOuvert && (
                <ul className="carte liste-props">
                  {parTheme.find((x) => x.t.id === themeOuvert)!.props.map(({ s, texte }) => (
                    <li key={s.id}>
                      <Link href={`/candidats/${c.id}/${s.id}`} className="liste-props__item">
                        <span className="surtitre">{s.titre}</span>
                        <span>{texte}</span>
                        <Icon name="chevron-right" size={18} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {onglet === 'debats' && (
            <section aria-labelledby="h-debats-c">
              <h2 className="titre-section" id="h-debats-c">Débats</h2>
              <ul className="carte liste-liens">
                {debats.map((d) => (
                  <li key={d.to}>
                    <Link href={d.to} className="liste-liens__item">
                      <span className="pastille teinte-moutarde"><Icon name={d.live ? 'radio' : 'circle-play'} size={18} /></span>
                      <span className="liste-liens__txt"><strong>{d.titre}</strong><span>{d.detail} · {d.minutes} min de parole</span></span>
                      <Icon name="chevron-right" size={18} />
                    </Link>
                  </li>
                ))}
                {refuse && (
                  <li className="liste-liens__item">
                    <span className="pastille"><Icon name="circle-x" size={18} /></span>
                    <span className="liste-liens__txt"><strong>Débat · {DIRECT.titre}</strong><span>Invitation refusée</span></span>
                  </li>
                )}
              </ul>
              <p className="note-tirage"><Icon name="users" size={16} /> Tous les candidats sont invités à chaque débat.</p>
            </section>
          )}

          {onglet === 'temps' && (
            <section aria-labelledby="h-temps" className="carte carte-pad">
              <h2 className="titre-section" id="h-temps">Temps de parole</h2>
              <p className="candidat__temps"><strong>{totalMin} min</strong> au total sur {c.debats} débats · moyenne de tous les candidats : {moyenne} min</p>
              <div className="jauge" aria-hidden>
                <span style={{ width: `${(c.tempsDeParole / max) * 100}%` }} />
              </div>
              <p className="note-tirage"><Icon name="timer" size={16} /> Chaque candidat a le même temps maximum par thème. <Link href="/methode/equite">Voir le compteur d’équité</Link></p>
            </section>
          )}
        </div>
        <aside className="col-laterale">
          <Sources texte="3 documents officiels" url="https://www.conseil-constitutionnel.fr" />
        </aside>
      </div>
    </Page>
  );
}

/* ---------- D05 / M04 · Fiche proposition ---------- */

export function Proposition() {
  const { id, sujet: sid } = useParams<{ id: string; sujet: string }>();
  const c = CANDIDATS_PAR_ID[id as CandidatId];
  const theme = THEMES.find((t) => t.sujets.some((s) => s.id === sid));
  const sujet = theme?.sujets.find((s) => s.id === sid);
  const texte = sujet?.propositions[id as CandidatId];
  const { ordre, attente } = useTirage(
    theme ? theme.sujets.flatMap((s) => CANDIDATS.filter((x) => x.id !== id && s.propositions[x.id]).map((x) => ({ x, s }))) : [],
    `${id}/${sid}`,
  );
  const autres = ordre.slice(0, 2);
  if (!c || !theme || !sujet || !texte) return <Introuvable />;
  const f = fiche(c.id, sujet.id);
  const parti = partiDe(c);

  return (
    <Page className="proposition">
      <FilAriane miettes={[{ label: 'Comparer', to: '/comparer' }, { label: theme.titre, to: `/comparer/${theme.id}` }, { label: nomComplet(c) }]} />
      <div className="mise-en-page-2col">
        <div className="col-principale">
          <div className="proposition__qui">
            <Portrait src={c.photo} taille={32} />
            <span>{nomComplet(c)}</span>
            <span className="etiquette"><Icon name={theme.icone} size={14} /> {theme.titre}</span>
          </div>
          <h1 className="titre-page">{f?.titre ?? texte.replace(/\.$/, '')}</h1>

          {f ? (
            <>
              <section className="carte carte-pad bloc-info">
                <h2><Icon name="user-round" size={20} /> Ce que ça change pour toi</h2>
                <p>{f.pourToi}</p>
              </section>
              <section className="carte carte-pad bloc-info bloc-info--libre">
                <h2><Icon name="history" size={20} /> Déjà fait ailleurs ?</h2>
                <p>{f.ailleurs}</p>
              </section>
              <div className="pour-contre">
                <section className="carte carte-pad">
                  <h2><Icon name="circle-check" size={20} fill="var(--verdict-vrai)" /> Avantages</h2>
                  <ul>{f.avantages.map((a) => <li key={a}>{a}</li>)}</ul>
                </section>
                <section className="carte carte-pad">
                  <h2><Icon name="circle-alert" size={20} fill="var(--verdict-imprecis)" /> Limites</h2>
                  <ul>{f.limites.map((a) => <li key={a}>{a}</li>)}</ul>
                </section>
              </div>
              <div className="proposition__cout">
                <span><Icon name="wallet" size={20} /> Coût estimé</span>
                <span className="etiquette">{f.cout}</span>
              </div>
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
            <Sources texte="3 documents officiels du programme" url="https://www.conseil-constitutionnel.fr" />
            <Bouton pleine icone="scale" to={`/comparer/${theme.id}/${sujet.id}`}>Comparer avec les autres candidats</Bouton>
            <Bouton variante="contour" pleine to={`/candidats/${c.id}`}>Voir la fiche du candidat</Bouton>
          </div>
          <section className="carte carte-pad proposition__candidat desktop-only">
            <div className="proposition__candidat-haut">
              <Portrait src={c.photo} taille={56} className="arche" />
              <div>
                <strong>{nomComplet(c)}</strong>
                <p>{parti.nom} · {c.age} ans · {c.fonction}</p>
              </div>
            </div>
            <Bouton variante="tonal" pleine to={`/candidats/${c.id}`}>Voir la fiche du candidat</Bouton>
          </section>
          <section className="carte carte-pad desktop-only">
            <h2 className="sous-titre">Les autres candidats sur ce thème</h2>
            <ul key={String(attente)} className={cx('autres-theme', attente)}>
              {autres.map(({ x, s }) => (
                <li key={x.id + s.id}>
                  <Link href={`/candidats/${x.id}/${s.id}`}>
                    <Portrait src={x.photo} taille={32} />
                    <span>{fiche(x.id, s.id)?.titre ?? s.propositions[x.id]}</span>
                    <Icon name="chevron-right" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
            <Bouton pleine icone="scale" to={`/comparer/${theme.id}/${sujet.id}`}>Comparer avec les autres candidats</Bouton>
          </section>
          <Sources texte="3 documents officiels du programme" url="https://www.conseil-constitutionnel.fr" className="desktop-only" />
        </aside>
      </div>
    </Page>
  );
}
