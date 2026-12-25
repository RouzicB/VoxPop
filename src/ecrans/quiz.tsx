'use client';
// "Qui propose ça ?": ten real proposals, one per candidate. Find out who defends each of them,
// then see what the two others say on the same subject.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import { BarreComprendre } from '../components/BarreComprendre';
import { Bouton, Portrait, TexteGlossaire } from '../components/ui';
import { Page } from '../components/layout/Layout';
import { cx, melanger, useHydrate } from '../lib/utils';
import { CANDIDATS, CANDIDATS_PAR_ID, nomComplet, partiDe, type CandidatId } from '../data/candidats';
import { QUESTIONS, type Question } from '../data/quiz';

type Manche = Question & { choix: CandidatId[] };

const PAR_SERIE = CANDIDATS.length;
const NB_SERIES = QUESTIONS.length / PAR_SERIE;

/** Three series without any question in common. Each one has a question per candidate: nobody comes up more than others. */
function tirer(hasard: boolean): Manche[][] {
  const tas = CANDIDATS.map((c) => {
    const siennes = QUESTIONS.filter((q) => q.qui === c.id);
    return hasard ? melanger(siennes) : siennes;
  });
  return Array.from({ length: NB_SERIES }, (_, k) => {
    const serie = tas.map((siennes) => siennes[k]);
    if (!hasard) return serie.map((q) => ({ ...q, choix: [q.qui, ...q.autres.slice(0, 2)] }));
    return melanger(serie).map((q) => ({ ...q, choix: melanger([q.qui, ...melanger(q.autres).slice(0, 2)]) }));
  });
}

const accord = (n: number) => `${n} bonne${n > 1 ? 's' : ''} réponse${n > 1 ? 's' : ''}`;

export function Quiz() {
  const hydrate = useHydrate();
  const [partie, setPartie] = useState(0);
  const tour = Math.floor(partie / NB_SERIES);
  const series = useMemo(() => tirer(hydrate || tour > 0), [hydrate, tour]);
  const manches = series[partie % NB_SERIES];
  const [reponses, setReponses] = useState<CandidatId[]>([]);
  const [n, setN] = useState(0);
  const suite = useRef<HTMLElement>(null);
  const joue = useRef(false);

  // The pressed button is gone: keyboard and screen reader go on from the answer, the next question or the score
  useEffect(() => {
    if (!joue.current) return;
    suite.current?.focus({ preventScroll: true });
    suite.current?.scrollIntoView({ block: 'nearest' });
  }, [reponses.length, n, partie]);

  const bonnes = reponses.filter((r, i) => r === manches[i].qui).length;
  const fini = n === manches.length;

  return (
    <Page className="page-quiz">
      <div className="mise-en-page-laterale">
        <BarreComprendre actif="quiz" />
        <div className="page-quiz__principal">
          <header className="page-quiz__entete">
            <h1 className="titre-page">Teste tes connaissances</h1>
            <p>{PAR_SERIE} vraies propositions, une par candidat. À toi de trouver qui les défend.</p>
          </header>
          {fini ? (
            <Bilan
              key={partie}
              manches={manches}
              reponses={reponses}
              bonnes={bonnes}
              titre={suite}
              onRejouer={() => { setReponses([]); setN(0); setPartie(partie + 1); }}
            />
          ) : (
            <section className={cx('carte quiz', !hydrate && 'attente-visite')} aria-labelledby="h-quiz">
              <div className="quiz__tete">
                <h2 className="quiz__titre" id="h-quiz">Qui propose ça&nbsp;?</h2>
                <p className="quiz__score">Question {n + 1} sur {manches.length}{reponses.length > 0 && <span>{accord(bonnes)}</span>}</p>
                <Pas manches={manches} reponses={reponses} n={n} />
              </div>
              <Manche
                key={`${partie}-${n}`}
                manche={manches[n]}
                reponse={reponses[n]}
                derniere={n === manches.length - 1}
                suite={suite}
                onReponse={(id) => { joue.current = true; setReponses([...reponses, id]); }}
                onSuivante={() => setN(n + 1)}
              />
            </section>
          )}
        </div>
      </div>
    </Page>
  );
}

/** One mark per question. The count next to it says the same in words. */
function Pas({ manches, reponses, n }: { manches: Manche[]; reponses: CandidatId[]; n: number }) {
  return (
    <span className="quiz__pas" aria-hidden>
      {manches.map((m, i) => (
        <span key={i} className={cx(i === n && 'quiz__pas--ici', reponses[i] && (reponses[i] === m.qui ? 'quiz__pas--juste' : 'quiz__pas--faux'))} />
      ))}
    </span>
  );
}

function Manche({ manche, reponse, derniere, suite, onReponse, onSuivante }: {
  manche: Manche;
  reponse?: CandidatId;
  derniere: boolean;
  suite: React.RefObject<HTMLElement | null>;
  onReponse: (id: CandidatId) => void;
  onSuivante: () => void;
}) {
  const { theme, sujet, qui, choix } = manche;
  const juste = reponse === qui;
  return (
    <>
      <div className="quiz__question">
        <p className="quiz__texte" ref={reponse ? undefined : suite as React.RefObject<HTMLParagraphElement>} tabIndex={-1}><TexteGlossaire>{sujet.propositions[qui]!}</TexteGlossaire></p>
        <p className="quiz__sujet">{theme.titre}&nbsp;: {sujet.titre}</p>
      </div>
      <div className="quiz__bas">
        {reponse ? (
          <>
            <p className="quiz__verdict" ref={suite as React.RefObject<HTMLParagraphElement>} tabIndex={-1}>
              <Icon name={juste ? 'circle-check' : 'circle-x'} size={22} />
              <span>{juste ? 'Oui, c’est ' : 'Non, c’est '}<strong>{nomComplet(CANDIDATS_PAR_ID[qui])}</strong>.</span>
            </p>
            <Bouton iconeFin="arrow-right" onClick={onSuivante}>{derniere ? 'Voir mon score' : 'Question suivante'}</Bouton>
          </>
        ) : (
          <p className="quiz__aide">Choisis parmi ces trois candidats.</p>
        )}
      </div>
      <ul className="quiz__choix">
        {choix.map((id) => {
          const c = CANDIDATS_PAR_ID[id];
          const bon = id === qui;
          const corps = (
            <>
              <Portrait src={c.photo} taille={96} className="arche" />
              <span className="quiz__nom"><strong>{nomComplet(c)}</strong><span>{partiDe(c).nom}</span></span>
              {reponse && (
                <span className="quiz__suite">
                  {bon ? (
                    <span className="quiz__marque"><Icon name="check" size={14} strokeWidth={2.4} /> C’est sa proposition</span>
                  ) : (
                    <><span className="quiz__marque">{id === reponse ? 'Ta réponse, qui propose plutôt\u00a0:' : 'Propose plutôt\u00a0:'}</span>{sujet.propositions[id]}</>
                  )}
                  <span className="quiz__voir">{bon ? 'Voir la source' : 'Voir sa proposition'} <Icon name="chevron-right" size={14} /></span>
                </span>
              )}
            </>
          );
          return (
            <li key={id}>
              {reponse ? (
                <Link href={`/candidats/${id}/${sujet.id}`} className={cx('quiz__carte', bon && 'quiz__carte--bon', id === reponse && 'quiz__carte--choisi')}>{corps}</Link>
              ) : (
                <button type="button" className="quiz__carte" onClick={() => onReponse(id)}>{corps}</button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function motDeFin(part: number) {
  if (part === 1) return 'Sans faute. Tu connais bien les programmes.';
  if (part >= 0.7) return 'Tu connais déjà bien les programmes.';
  if (part >= 0.4) return 'Pas mal : plusieurs programmes se ressemblent sur ces sujets.';
  return 'Ce n’est pas facile : plusieurs programmes se ressemblent. Les comparer aide à y voir clair.';
}

/** Score: the sun of the home page, as high as the number of right answers. */
function Bilan({ manches, reponses, bonnes, titre, onRejouer }: {
  manches: Manche[];
  reponses: CandidatId[];
  bonnes: number;
  titre: React.RefObject<HTMLElement | null>;
  onRejouer: () => void;
}) {
  return (
    <section className="carte bilan" aria-labelledby="h-bilan">
      <div className="bilan__haut">
        <svg className="bilan__ciel" viewBox="0 0 600 220" preserveAspectRatio="xMidYMax slice" aria-hidden>
          <g className="bilan__astre" style={{ '--manque': 1 - bonnes / manches.length } as React.CSSProperties}>
            <circle cx="300" cy="140" r="118" fill="var(--rose)" />
            <circle cx="300" cy="140" r="101" fill="var(--terracotta)" />
            <circle cx="300" cy="140" r="84" fill="var(--orange)" />
            <circle cx="300" cy="140" r="67" fill="var(--moutarde)" />
          </g>
          <path d="M-400 176C-320 156 -240 156 -160 176S0 196 80 176S240 156 320 176S480 196 560 176S720 156 800 176S960 196 1040 176V400H-400Z" fill="var(--petrole)" />
          <path d="M-400 198C-320 214 -240 214 -160 198S0 182 80 198S240 214 320 198S480 182 560 198S720 214 800 198S960 182 1040 198V400H-400Z" fill="var(--chocolat)" />
        </svg>
      </div>
      <div className="bilan__corps">
        <h2 className="bilan__score" id="h-bilan" ref={titre as React.RefObject<HTMLHeadingElement>} tabIndex={-1}>{accord(bonnes)} sur&nbsp;{manches.length}</h2>
        <p>{motDeFin(bonnes / manches.length)}</p>
        <div className="actions">
          <Bouton icone="rotate-ccw" onClick={onRejouer}>Refaire une série</Bouton>
          <Bouton variante="contour" icone="scale" to="/comparer">Comparer les programmes</Bouton>
        </div>
      </div>
      <h3 className="bilan__sous">Les {manches.length} propositions</h3>
      <ul className="bilan__liste">
        {manches.map((m, i) => {
          const c = CANDIDATS_PAR_ID[m.qui];
          const juste = reponses[i] === m.qui;
          return (
            <li key={m.qui}>
              <Link href={`/candidats/${m.qui}/${m.sujet.id}`} className="bilan__ligne">
                <Portrait src={c.photo} taille={48} className="arche" />
                <span className="bilan__txt">
                  <strong>{nomComplet(c)}</strong>
                  <span>{m.sujet.propositions[m.qui]}</span>
                </span>
                <span className="bilan__marque">
                  <Icon name={juste ? 'circle-check' : 'circle-x'} size={20} />
                  {juste ? 'Trouvé' : 'Raté'}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
