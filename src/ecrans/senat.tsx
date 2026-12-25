'use client';
// D20a/M35a laws voted in the Senate, D20/D20b/M35 vote of a law seat by seat.
import { useMemo, useState, type PointerEvent } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import { Champ, FilAriane, Puce, Segment } from '../components/ui';
import { BarreComprendre, teinteSujet } from '../components/BarreComprendre';
import { Page } from '../components/layout/Layout';
import { cx, norm } from '../lib/utils';
import {
  CHOIX, COULEURS_VOTE, GROUPES, LIBELLES_VOTE, LOIS, TOTAL_SIEGES, estAdopte, exprimes, hemicycle, loi as trouverLoi,
  majorite, positionGroupe, repartitionParGroupe, type Choix, type Loi, type Repartition, type Siege,
} from '../data/senat';
import { Introuvable } from './divers';

function Barre({ r, total }: { r: Repartition; total: number }) {
  return (
    <span className="barre-vote" aria-hidden>
      {CHOIX.map((c) => (r[c] ? <span key={c} style={{ width: `${(r[c] / total) * 100}%`, background: COULEURS_VOTE[c] }} /> : null))}
    </span>
  );
}

/* ---------- D20a · liste ---------- */

export function Lois() {
  const [filtre, setFiltre] = useState<'tous' | 'adoptes' | 'rejetes'>('tous');
  const [q, setQ] = useState('');
  const [ordre, setOrdre] = useState<'recentes' | 'anciennes'>('recentes');
  const adoptes = LOIS.filter((l) => estAdopte(l.total)).length;
  const liste = LOIS.filter((l) => (filtre === 'tous' ? true : filtre === 'adoptes' ? estAdopte(l.total) : !estAdopte(l.total)))
    .filter((l) => !q.trim() || norm(`${l.titre} ${l.theme} ${l.resume} ${l.numero}`).includes(norm(q.trim())));
  if (ordre === 'anciennes') liste.reverse();
  const mois = [...new Set(liste.map((l) => l.moisLong))];

  return (
    <Page className="lois">
      <div className="mise-en-page-laterale">
        <BarreComprendre actif="senat" />
        <div>
          <header className="sujet-entete">
            <span className={`pastille pastille--grande teinte-${teinteSujet('senat')}`}><Icon name="vote" size={26} /></span>
            <p className="surtitre">Comprendre</p>
            <h1 className="titre-page">Lois votées au Sénat</h1>
            <p className="sujet-entete__desc">Les textes votés en séance publique, du plus récent au plus ancien. Ouvre une loi pour voir le vote de chaque groupe, siège par siège.</p>
            <ul className="meta-puces">
              <li>{LOIS.length} textes votés</li>
              <li>{adoptes} adoptés</li>
              <li>{LOIS.length - adoptes} rejetés</li>
              <li>Session 2026-2027</li>
              <li>Mis à jour le 9 déc.</li>
            </ul>
          </header>
          <div className="filtres">
            <div className="puces">
              <Puce actif={filtre === 'tous'} onClick={() => setFiltre('tous')} compte={LOIS.length}>Tous</Puce>
              <Puce actif={filtre === 'adoptes'} onClick={() => setFiltre('adoptes')} compte={adoptes}>Adoptés</Puce>
              <Puce actif={filtre === 'rejetes'} onClick={() => setFiltre('rejetes')} compte={LOIS.length - adoptes}>Rejetés</Puce>
            </div>
            <Champ icone="search" type="search" placeholder="Rechercher une loi…" aria-label="Rechercher une loi" value={q} onChange={(e) => setQ(e.target.value)} className="lois__recherche" />
            <button type="button" className="puce" onClick={() => setOrdre(ordre === 'recentes' ? 'anciennes' : 'recentes')}>
              <Icon name="sliders-horizontal" size={16} />
              {ordre === 'recentes' ? 'Plus récentes d’abord' : 'Plus anciennes d’abord'}
            </button>
          </div>
          {mois.map((m) => {
            const duMois = liste.filter((l) => l.moisLong === m);
            return (
              <section key={m} className="lois__mois" aria-label={m}>
                <h2 className="lois__mois-titre">{m} <span>{duMois.length} texte{duMois.length > 1 ? 's' : ''} voté{duMois.length > 1 ? 's' : ''}</span></h2>
                <ul className="lois__liste">
                  {duMois.map((l) => <LigneLoi key={l.id} l={l} />)}
                </ul>
              </section>
            );
          })}
          {liste.length === 0 && <p className="section-intro">Aucune loi ne correspond à ta recherche.</p>}
          <p className="note-tirage"><Icon name="info" size={16} /> Source : scrutins publics du Sénat (senat.fr). Liste mise à jour après chaque séance.</p>
        </div>
      </div>
    </Page>
  );
}

const TEINTES_BREF = ['moutarde', 'petrole', 'sauge'] as const;

function LigneLoi({ l }: { l: Loi }) {
  const adopte = estAdopte(l.total);
  const tot = TOTAL_SIEGES;
  return (
    <li>
      <Link href={`/comprendre/senat/${l.id}`} className="carte ligne-loi">
        <span className="ligne-loi__date"><strong>{l.jour}</strong>{l.mois}</span>
        <span className="ligne-loi__corps">
          <span className="ligne-loi__meta"><span className="etiquette">{l.theme}</span> {l.type}, scrutin public n° {l.numero}</span>
          <strong>{l.titre}</strong>
        </span>
        <span className="ligne-loi__resultat">
          <span className="ligne-loi__verdict">
            <span className={cx('etiquette', adopte ? 'etiquette--adopte' : 'etiquette--rejete')}>
              <Icon name={adopte ? 'circle-check' : 'circle-x'} size={14} /> {adopte ? 'Adopté' : 'Rejeté'}
            </span>
            <span>Majorité : {majorite(l.total)} voix</span>
          </span>
          <Barre r={l.total} total={tot} />
          <span className="ligne-loi__chiffres">{l.total.pour} pour, {l.total.contre} contre, {l.total.abstention} abst.</span>
        </span>
        <Icon name="chevron-right" size={18} className="ligne-loi__chevron" />
      </Link>
    </li>
  );
}

/* ---------- D20 / D20b · vote seat by seat ---------- */

function Hemicycle({ l, mode }: { l: Loi; mode: 'vote' | 'groupe' }) {
  const sieges = useMemo(() => hemicycle(l), [l]);
  const [survol, setSurvol] = useState<Siege | null>(null);
  const W = 1000, H = 530, cx0 = 500, cy0 = 505, R = 480;
  const couleurGroupe = Object.fromEntries(GROUPES.map((g) => [g.id, g.couleur]));
  const adopte = estAdopte(l.total);
  const libelleGroupe = (id: string) => GROUPES.find((g) => g.id === id)!;

  return (
    <div className="hemicycle">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Hémicycle de ${TOTAL_SIEGES} sièges : ${l.total.pour} pour, ${l.total.contre} contre, ${l.total.abstention} abstentions, ${l.total.sansVote} sans vote.`}>
        {sieges.map((s) => (
          <rect
            key={s.n}
            x={-11}
            y={-12}
            width={22}
            height={24}
            rx={5}
            transform={`translate(${(cx0 + s.x * R).toFixed(1)} ${(cy0 - s.y * R).toFixed(1)}) rotate(${(90 - (Math.atan2(s.y, s.x) * 180) / Math.PI).toFixed(1)})`}
            fill={mode === 'vote' ? COULEURS_VOTE[s.choix] : couleurGroupe[s.groupe]}
            className={cx('siege', survol?.n === s.n && 'siege--survol')}
            onMouseEnter={() => setSurvol(s)}
            onMouseLeave={() => setSurvol(null)}
          />
        ))}
        <rect x={cx0 - 48} y={cy0 - 142} width={96} height={30} rx={15} className={adopte || mode === 'groupe' ? 'hemicycle__puce' : 'hemicycle__puce hemicycle__puce--rejete'} />
        <text x={cx0} y={cy0 - 122} textAnchor="middle" className="hemicycle__etiquette">{mode === 'vote' ? (adopte ? 'Adopté' : 'Rejeté') : 'Composition'}</text>
        <text x={cx0} y={cy0 - 30} textAnchor="middle" className="hemicycle__grand">{mode === 'vote' ? l.total.pour : TOTAL_SIEGES}</text>
        <text x={cx0} y={cy0 + 6} textAnchor="middle" className="hemicycle__petit">
          {mode === 'vote' ? `voix pour, sur ${exprimes(l.total)} exprimées` : 'sièges, 9 groupes et 3 non-inscrits'}
        </text>
      </svg>
      {survol && (
        <div className="hemicycle__bulle" style={{ left: `${((cx0 + survol.x * R) / W) * 100}%`, top: `${((cy0 - survol.y * R) / H) * 100}%` }} role="status">
          <strong>{libelleGroupe(survol.groupe).nom} ({survol.groupe})</strong>
          <span>{survol.choix === 'sansVote' ? 'Ne prend pas part au vote' : survol.choix === 'abstention' ? 'S’est abstenu·e' : `A voté ${survol.choix}`}</span>
          <span>Siège {survol.n}, rangée {survol.rangee}</span>
        </div>
      )}
      <div className="hemicycle__cotes" aria-hidden><span>← Gauche de l’hémicycle</span><span>Droite de l’hémicycle →</span></div>
      <ul className="legende">
        {mode === 'vote'
          ? CHOIX.map((c) => <li key={c}><i style={{ background: COULEURS_VOTE[c] }} />{LIBELLES_VOTE[c]} <strong>{l.total[c]}</strong></li>)
          : GROUPES.map((g) => <li key={g.id}><i style={{ background: g.couleur }} />{g.legende} <strong>{g.sieges}</strong></li>)}
      </ul>
    </div>
  );
}

/** Vote of one group. The figures show up in a tooltip, like on a chart: under the mouse, on tap, or with the keyboard. */
function BarreGroupe({ nom, sigle, r, total }: { nom: string; sigle: string; r: Record<Choix, number>; total: number }) {
  const [bulle, setBulle] = useState<{ x: number; choix?: Choix } | null>(null);
  const presents = CHOIX.filter((c) => r[c]);
  const pct = (n: number) => `${Math.round((n / total) * 100)}\u00a0%`;
  const suivre = (e: PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    let fin = 0;
    const choix = presents.find((c) => (fin += r[c] / total) >= x) ?? presents.at(-1);
    setBulle({ x: Math.min(1, Math.max(0, x)), choix });
  };
  return (
    <div
      className="groupe__barre"
      role="img"
      aria-label={`${nom} : ${presents.map((c) => `${LIBELLES_VOTE[c].toLowerCase()} ${r[c]}`).join(', ')}.`}
      tabIndex={0}
      onPointerDown={suivre}
      onPointerMove={suivre}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setBulle(null)}
      onFocus={() => setBulle((b) => b ?? { x: 0.5 })}
      onBlur={() => setBulle(null)}
    >
      <span className="barre-vote">
        {presents.map((c) => (
          <span key={c} className={cx(bulle?.choix && bulle.choix !== c && 'en-retrait')} style={{ width: `${(r[c] / total) * 100}%`, background: COULEURS_VOTE[c] }} />
        ))}
      </span>
      {bulle && (
        <span className="bulle-graphique" style={{ left: `clamp(92px, ${bulle.x * 100}%, 100% - 92px)` }}>
          <strong className="bulle-graphique__titre">{sigle}, {total} sénateurs</strong>
          {presents.map((c) => (
            <span key={c} className={cx('bulle-graphique__ligne', bulle.choix === c && 'bulle-graphique__ligne--active')}>
              <i style={{ background: COULEURS_VOTE[c] }} />{c === 'sansVote' ? 'Sans vote' : LIBELLES_VOTE[c]}<strong>{r[c]}</strong><span>{pct(r[c])}</span>
            </span>
          ))}
        </span>
      )}
    </div>
  );
}

export function VoteLoi() {
  const { loi } = useParams<{ loi: string }>();
  const l = trouverLoi(loi);
  const [mode, setMode] = useState<'vote' | 'groupe'>('vote');
  if (!l) return <Introuvable />;
  const adopte = estAdopte(l.total);
  const parGroupe = repartitionParGroupe(l);

  return (
    <Page className="vote-loi">
      <FilAriane miettes={[{ label: 'Comprendre', to: '/comprendre' }, { label: 'Lois votées au Sénat', to: '/comprendre/senat' }, { label: `Scrutin n° ${l.numero}` }]} />
      <div className="vote-loi__haut">
        <div>
          <div className="puces">
            <span className="etiquette etiquette--sombre">Sénat</span>
            <span className="etiquette">Scrutin public n° {l.numero}</span>
            <span className="etiquette etiquette--moutarde">{l.seance}</span>
          </div>
          <h1 className="titre-page">{l.titre}</h1>
          <p className="vote-loi__date">Vote du {l.date}, {TOTAL_SIEGES} sénateurs et sénatrices</p>
          <p className="vote-loi__resume">{l.resume}</p>
          <ul className="en-bref" aria-label={adopte ? 'Ce que le texte prévoit' : 'Ce que le texte prévoyait'}>
            {l.enBref.map((b, i) => (
              <li key={b.titre} className="carte">
                <span className={`en-bref__picto teinte-${TEINTES_BREF[i]}`}><Icon name={b.icone} size={34} /></span>
                <span className="en-bref__txt">
                  <span className="en-bref__label">{i === 2 ? 'Pour qui ?' : adopte ? 'Ce qui est prévu' : 'Ce qui était prévu'}</span>
                  <strong>{b.titre}</strong>
                  <span>{b.texte}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <section className="resultat" aria-label="Résultat du vote">
          <p className="surtitre">Résultat du vote</p>
          <p className="resultat__verdict"><Icon name={adopte ? 'circle-check' : 'circle-x'} size={40} color="#fffcf7" fill={adopte ? 'var(--palette-petrole)' : 'var(--palette-terracotta)'} /> {adopte ? 'Adopté' : 'Rejeté'}</p>
          <div className="duel-vote">
            <p className="duel-vote__noms" aria-hidden><span>Pour</span><span>Contre</span></p>
            <p className="duel-vote__barre">
              <span style={{ width: `${(l.total.pour / exprimes(l.total)) * 100}%` }}><span className="sr-only">Pour : </span>{l.total.pour}</span>
              <span><span className="sr-only">Contre : </span>{l.total.contre}</span>
            </p>
            <p className="duel-vote__seuil"><span aria-hidden />Il fallait {majorite(l.total)} voix pour</p>
          </div>
          <ul className="resultat__autres">
            <li><i style={{ background: COULEURS_VOTE.abstention }} /><strong>{l.total.abstention}</strong> abstentions</li>
            <li><i style={{ background: '#e4d8c5' }} /><strong>{l.total.sansVote}</strong> sans vote</li>
          </ul>
        </section>
      </div>

      <section className="carte carte-pad qui-a-vote" aria-labelledby="h-qui">
        <div className="qui-a-vote__entete">
          <div>
            <h2 className="titre-section" id="h-qui">Qui a voté quoi ?</h2>
            <p className="section-intro">Chaque arc est un siège. {mode === 'vote' ? 'Les couleurs indiquent le vote' : 'Les couleurs repèrent les groupes politiques'}, placés de gauche à droite comme dans l’hémicycle.</p>
          </div>
          <div className="qui-a-vote__mode">
            <span>Colorer par</span>
            <Segment label="Colorer par" valeur={mode} onChange={setMode} options={[{ v: 'vote', label: 'Vote' }, { v: 'groupe', label: 'Groupe politique' }]} />
          </div>
        </div>
        <Hemicycle l={l} mode={mode} />
      </section>

      <section aria-labelledby="h-groupes">
        <h2 className="titre-section titre-puce" id="h-groupes">Le vote, groupe par groupe</h2>
        <p className="section-intro">Les groupes sont rangés comme dans l’hémicycle, de gauche à droite. <span className="desktop-only">Passe la souris sur une barre pour voir le détail.</span><span className="mobile-only">Touche une barre pour voir le détail.</span></p>
        <ul className="legende legende--gauche">
          {CHOIX.map((c) => <li key={c}><i style={{ background: COULEURS_VOTE[c] }} />{LIBELLES_VOTE[c]}</li>)}
        </ul>
        <ul className="carte groupes">
          {GROUPES.map((g) => {
            const r = parGroupe[g.id];
            const pos = positionGroupe(r);
            return (
              <li key={g.id} className="groupe">
                <span className="groupe__pastille" style={{ background: g.couleur }} aria-hidden />
                <span className="groupe__nom"><strong>{g.nom}</strong><span>{g.id}, {g.sieges} sénateur{g.sieges > 1 ? 's' : ''}</span></span>
                <BarreGroupe nom={g.nom} sigle={g.id} r={r} total={g.sieges} />
                <span className={cx('etiquette', pos === 'Pour' ? 'etiquette--pour' : pos === 'Contre' ? 'etiquette--contre' : 'etiquette--divise')}>{pos}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <ul className="infos-3">
        <li className="carte carte-pad"><span className="info-num">1</span><strong>Un siège, une personne</strong><p>{TOTAL_SIEGES} sénateurs et sénatrices, élus pour six ans par les grands électeurs (élus locaux).</p></li>
        <li className="carte carte-pad"><span className="info-num">2</span><strong>De gauche à droite</strong><p>Les groupes sont placés comme dans l’hémicycle du Sénat.</p></li>
        <li className="carte carte-pad"><span className="info-num">3</span><strong>D’où viennent les chiffres</strong><p>Composition des groupes au 8 décembre 2026. Source : scrutin public n° {l.numero}, compte rendu intégral de la séance (senat.fr).</p></li>
      </ul>
    </Page>
  );
}
