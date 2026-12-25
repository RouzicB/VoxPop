'use client';
// Débats: D09/M09 list, D03/M10/M24/M13/M25 live, D22/M37 join, M28 report follow-up, D10/M20 replay.
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import {
  BadgeDirect, BadgeVerdict, Bandeau, Bouton, BoutonPartager, Champ, FilAriane, Portrait, Puce, Segment, Feuille,
} from '../components/ui';
import { CarteProposition } from '../components/cartes';
import { Lecteur } from '../components/Lecteur';
import { FormulaireCompte } from '../components/FormulaireCompte';
import { Page } from '../components/layout/Layout';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { cx, horloge, nombre, useHydrate, useTirage } from '../lib/utils';
import { AGENDA, DIRECT, REPLAYS, replay as trouverReplay, type Question } from '../data/debats';
import { CANDIDATS_PAR_ID, nomComplet, partiDe } from '../data/candidats';
import { THEMES_PAR_ID, trouverSujet } from '../data/themes';
import { verification } from '../data/verifications';
import { Introuvable } from './divers';

/* ---------- D09 / M09 · Débats ---------- */

export function Debats() {
  const { rappels, basculer } = useStore();
  const { toast } = useUI();
  const [vue, setVue] = useState<'avenir' | 'replays'>('avenir');
  const [refus, setRefus] = useState(false);
  const invites = DIRECT.intervenants.map((i) => CANDIDATS_PAR_ID[i.candidat]);

  const rappel = (id: string, titre: string) => {
    const on = basculer('rappels', id);
    toast(on ? `Rappel activé : ${titre}` : 'Rappel retiré', 'bell');
  };

  return (
    <Page className="debats">
      <Segment
        label="Débats"
        valeur={vue}
        onChange={setVue}
        options={[{ v: 'avenir', label: 'À venir' }, { v: 'replays', label: 'Replays' }]}
        className="debats__segment-mobile mobile-only"
      />
      <Bandeau
        className="mobile-hidden"
        titre="Débats"
        intro="Les candidat·es face à face, en direct ou en replay. Chaque temps de parole est chronométré et affiché pendant le débat."
        motif="deux-soleils"
      >
        <div className="puces">
          <Link href="/debats/direct" className="puce puce--sombre"><Icon name="radio" size={16} /> En direct maintenant · {DIRECT.titre}</Link>
          <button type="button" className="puce" onClick={() => setVue('avenir')}><Icon name="calendar" size={16} /> {AGENDA.length} débats à venir</button>
          <button type="button" className="puce" onClick={() => setVue('replays')}><Icon name="history" size={16} /> 12 replays</button>
        </div>
        <Segment
          label="Débats"
          valeur={vue}
          onChange={setVue}
          options={[{ v: 'avenir', label: 'À venir' }, { v: 'replays', label: 'Replays' }]}
          className="debats__segment"
        />
      </Bandeau>

      <section className="carte direct-une" aria-labelledby="h-direct">
        <Link href="/debats/direct" className="direct-une__visuel">
          <img src={DIRECT.image} alt="" />
          <span className="direct-une__haut">
            <span className="etiquette etiquette--sombre">Aujourd’hui · depuis {DIRECT.depuis}</span>
            <BadgeDirect clair />
          </span>
          <span className="direct-une__titre">{DIRECT.titre}</span>
          <span className="direct-une__lecture" aria-hidden><Icon name="play" size={26} color="#fffbf5" fill="#fffbf5" /></span>
        </Link>
        <div className="direct-une__txt">
          <p className="surtitre">En ce moment</p>
          <h2 id="h-direct">{DIRECT.titre}</h2>
          <ul className="avatars" aria-label="Candidat·es invité·es">
            {invites.map((c) => <li key={c.id}><Portrait src={c.photo} alt={nomComplet(c)} taille={40} bord /></li>)}
          </ul>
          <p><span className="desktop-only">{DIRECT.invites}</span><span className="mobile-only">5 candidats invités · 2 jeunes citoyens tirés au sort</span></p>
          <button type="button" className="ligne-lien" onClick={() => setRefus(true)}>
            <Icon name="user-x" size={18} /> {DIRECT.refus.length} candidats ont refusé l’invitation <Icon name="chevron-right" size={16} />
          </button>
          <div className="actions">
            <Bouton icone="play" to="/debats/direct">Regarder</Bouton>
            <Bouton variante="contour" icone="calendar" onClick={() => document.getElementById('h-calendrier')?.scrollIntoView({ behavior: 'smooth' })}>Calendrier</Bouton>
          </div>
        </div>
      </section>

      {vue === 'avenir' ? (
        <section aria-labelledby="h-calendrier">
          <h2 className="titre-section" id="h-calendrier">Calendrier</h2>
          <ul className="grille-agenda carte-mobile">
            {AGENDA.map((d) => {
              const on = rappels.includes(d.id);
              return (
                <li key={d.id} className="carte agenda">
                  <span className="badge-date"><span>{d.jour}</span><strong>{d.num}</strong></span>
                  <span className="agenda__txt"><strong>{d.titre}</strong><span>{d.detail}</span></span>
                  <button type="button" className={cx('btn-icone', on && 'btn-icone--actif')} aria-pressed={on} aria-label={on ? `Retirer le rappel : ${d.titre}` : `Me rappeler : ${d.titre}`} onClick={() => rappel(d.id, d.titre)}>
                    <Icon name="bell" size={20} fill={on ? 'var(--palette-moutarde)' : 'none'} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <section aria-labelledby="h-replays">
          <h2 className="titre-section" id="h-replays">Replays</h2>
          <ul className="grille-replays">
            {REPLAYS.map((r) => (
              <li key={r.id}>
                <Link href={`/debats/replays/${r.id}`} className="carte carte-replay">
                  <span className="carte-replay__img">
                    <img src={r.image} alt="" loading="lazy" />
                    <span className="duree">{r.duree}</span>
                  </span>
                  <span className="carte-replay__txt">
                    <span className="surtitre">Replay du {r.date}</span>
                    <strong>{r.titre}</strong>
                    <span>{r.chapitres.length} chapitres · {r.verifs.length} vérification{r.verifs.length > 1 ? 's' : ''}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="note-tirage"><Icon name="captions" size={16} /> Tous les replays sont sous-titrés et découpés par thème.</p>
        </section>
      )}

      <Feuille ouvert={refus} onClose={() => setRefus(false)} surTitre={`Débat · ${DIRECT.titre}`} surIcone="user-x" titre="Ils ont refusé l’invitation" pied={<Bouton pleine onClick={() => setRefus(false)}>Compris</Bouton>}>
        <ul className="liste-refus">
          {DIRECT.refus.map((id) => {
            const c = CANDIDATS_PAR_ID[id];
            return (
              <li key={id}>
                <Portrait src={c.photo} taille={44} />
                <span><strong>{nomComplet(c)}</strong><span>{partiDe(c).nom}</span></span>
              </li>
            );
          })}
        </ul>
        <p className="feuille__note">Chaque candidat·e est invité·e aux mêmes conditions. Un refus est indiqué tel quel, sans commentaire.</p>
      </Feuille>
    </Page>
  );
}

/* ---------- D03 / M10 · Direct ---------- */

function Intervenants({ temps }: { temps: number }) {
  const { ordre: liste, attente } = useTirage(DIRECT.intervenants, 'direct');
  return (
    <ul key={String(attente)} className={cx('intervenants', attente)} aria-label="Temps de parole">
      {liste.map((i) => {
        const c = CANDIDATS_PAR_ID[i.candidat];
        const parle = i.candidat === DIRECT.parle;
        const m = i.minutes + (parle ? Math.floor((temps - 2530) / 60) : 0);
        return (
          <li key={i.candidat} className={cx('intervenant', parle && 'intervenant--parle')}>
            <Portrait src={c.photo} taille={40} />
            <span>
              <strong>{nomComplet(c)}</strong>
              <span>
                {parle && <Icon name="audio-lines" size={13} />} {Math.max(i.minutes, m)} min
                {parle && <span className="sr-only"> · parle en ce moment</span>}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function CarteVerifDirect() {
  const v = DIRECT.verif;
  const auteur = CANDIDATS_PAR_ID[v.auteur];
  return (
    <section className="carte carte-pad verif-direct" aria-label="Vérifié en direct">
      <p className="surtitre"><Icon name="shield-check" size={14} /> Vérifié en direct · {v.heure}</p>
      <BadgeVerdict verdict={v.verdict} />
      <p className="verif-direct__citation">{v.citation}</p>
      <p className="verif-direct__note">Dit par {nomComplet(auteur)}. {v.note}</p>
      <Link href={`/verifier/${v.fiche}`} className="lien-fleche">Voir la fiche<span className="desktop-only"> de vérification</span> <Icon name="arrow-right" size={16} /></Link>
    </section>
  );
}

function Questions({ questions, setQuestions }: { questions: Question[]; setQuestions: (q: Question[]) => void }) {
  const { compte, basculer, utile } = useStore();
  const { ouvrir, toast } = useUI();
  const router = useRouter();
  const [texte, setTexte] = useState('');
  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    if (!compte) return router.push('/debats/direct/rejoindre');
    if (!texte.trim()) return;
    setQuestions([{ id: `q${Date.now()}`, pseudo: compte.pseudo, il: 'à l’instant', texte: texte.trim(), soutiens: 0 }, ...questions]);
    setTexte('');
    toast('Question envoyée : relue avant publication', 'send');
  };
  return (
    <div className="questions">
      <p className="questions__regle"><Icon name="shield-check" size={16} /> Questions relues avant publication<span className="mobile-only"> · Une question par personne, sans attaquer qui que ce soit</span>.</p>
      <ul className="questions__liste">
        {questions.map((q) => {
          const soutenu = utile.includes(q.id);
          return (
            <li key={q.id} className={cx('question', q.posee && 'question--posee')}>
              <span className="question__initiale" aria-hidden>{q.pseudo === 'Anonyme' ? '?' : q.pseudo[0].toUpperCase()}</span>
              <div className="question__haut">
                <strong>{q.pseudo}</strong>
                <span>{q.il}</span>
                {q.posee && <span className="etiquette etiquette--sombre"><Icon name="check" size={12} /> Posée</span>}
              </div>
              <p>{q.texte}</p>
              <div className="question__actions">
                <button
                  type="button"
                  className={cx('puce puce--petite', soutenu && 'puce--active')}
                  aria-pressed={soutenu}
                  onClick={() => (compte ? basculer('utile', q.id) : router.push('/debats/direct/rejoindre'))}
                >
                  <Icon name="thumbs-up" size={15} /> <span className="question__soutenir">Soutenir · </span>{q.soutiens + (soutenu ? 1 : 0)}
                </button>
                <button type="button" className="lien-discret" onClick={() => ouvrir({ type: 'signaler-message', auteur: q.pseudo, il: q.il, texte: q.texte })}>
                  <Icon name="flag" size={14} /> Signaler
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <form className="questions__form" onSubmit={envoyer}>
        <Champ placeholder="Écris ta question…" aria-label="Ta question" value={texte} onChange={(e) => setTexte(e.target.value)} maxLength={280} onFocus={() => !compte && router.push('/debats/direct/rejoindre')} />
        <button type="submit" className="btn-icone btn-icone--plein" aria-label="Envoyer la question"><Icon name="send" size={18} /></button>
      </form>
      <Bouton variante="contour" icone="hand" pleine onClick={() => (compte ? ouvrir({ type: 'parole' }) : router.push('/debats/direct/rejoindre'))}>Lever la main pour parler</Bouton>
    </div>
  );
}

function ComparerDirect() {
  const theme = THEMES_PAR_ID.emploi;
  const ids = DIRECT.intervenants.map((i) => i.candidat);
  const [sujetId, setSujetId] = useState(DIRECT.comparaison.sujet);
  const sujet = trouverSujet('emploi', sujetId)!.sujet;
  const { ordre, attente } = useTirage(ids, sujetId);
  return (
    <div className="comparer-direct">
      <h3>Que proposent les candidats pour {sujet.titre.toLowerCase() === 'rémunération des stages' ? 'les stages' : sujet.titre.toLowerCase()} ?</h3>
      <div className="puces puces--rail">
        {theme.sujets.slice(0, 3).map((s) => (
          <Puce key={s.id} actif={s.id === sujetId} onClick={() => setSujetId(s.id)}>{s.id === 'remuneration-des-stages' ? 'Stages' : s.titre}</Puce>
        ))}
      </div>
      <p className="note-tirage"><Icon name="shuffle" size={14} /> Ordre tiré au sort · candidats invités au débat</p>
      <ul key={String(attente)} className={cx('liste-props', attente)}>
        {ordre.map((id) => (
          <li key={id} className={cx(id === DIRECT.parle && 'prop--parle')}>
            {id === DIRECT.parle && <span className="etiquette etiquette--moutarde">Parle en ce moment</span>}
            <CarteProposition candidat={CANDIDATS_PAR_ID[id]} texte={sujet.propositions[id]} lien={`/candidats/${id}/${sujet.id}`} compacte />
          </li>
        ))}
      </ul>
      <Bouton variante="tonal" pleine iconeFin="arrow-right" to={`/comparer/emploi/${sujet.id}`}>Voir les 12 candidats</Bouton>
    </div>
  );
}

export function Direct() {
  const { prefs, setPref, compte } = useStore();
  const { setDirect, ouvrir } = useUI();
  const router = useRouter();
  const [t, setT] = useState(2530);
  const [panneau, setPanneau] = useState<'questions' | 'verifs'>('questions');
  const [onglet, setOnglet] = useState<'fil' | 'questions' | 'comparer'>('fil');
  const [questions, setQuestions] = useState<Question[]>(DIRECT.questions);
  const onTemps = useCallback((x: number) => setT(x), []);
  const onLecture = useCallback((on: boolean) => { if (on) setDirect(true); }, [setDirect]);
  const parle = CANDIDATS_PAR_ID[DIRECT.parle];
  const verif = verification(DIRECT.verif.fiche);

  const lecteur = (
    <Lecteur
      titre={`Débat · ${DIRECT.titre}`}
      image={DIRECT.image}
      duree={7200}
      sousTitres={DIRECT.sousTitre}
      direct={{ spectateurs: DIRECT.spectateurs, horloge: 2530 }}
      parle={nomComplet(parle)}
      onTemps={onTemps}
      onLecture={onLecture}
      className="lecteur--bord-mobile"
    />
  );

  return (
    <Page className="direct">
      <FilAriane miettes={[{ label: 'Débats', to: '/debats' }, { label: DIRECT.titre }]} />
      <div className="direct__grille">
        <div className="direct__principal">
          <div className="direct__video">
            {lecteur}
            <button type="button" className="direct__reduire mobile-only" aria-label="Réduire le direct (il continue en mini-lecteur)" onClick={() => { setDirect(true); router.push('/debats'); }}>
              <Icon name="chevron-down" size={24} color="#fffbf5" />
            </button>
          </div>
          {prefs.audioSeul && (
            <div className="carte carte-pad audio-actif mobile-only">
              <p><Icon name="headphones" size={18} /> <strong>Audio seul activé</strong> — La vidéo est coupée : le débat consomme beaucoup moins de données et de batterie.</p>
              <p className="muet">En cours — {nomComplet(parle)} parle — {DIRECT.titre} · {horloge(t)}</p>
              <Bouton variante="contour" taille="sm" icone="video" onClick={() => setPref('audioSeul', false)}>Revenir à la vidéo</Bouton>
            </div>
          )}
          <header className="direct__entete">
            <h1 className="titre-page">Débat · {DIRECT.titre}</h1>
            <p className="direct__meta"><BadgeDirect /> Depuis {Math.floor(t / 60)} min · {nombre(DIRECT.spectateurs)} personnes<span className="desktop-only"> · {DIRECT.absents} invités absents</span></p>
          </header>

          <section aria-labelledby="h-parole">
            <h2 className="sr-only" id="h-parole">Temps de parole</h2>
            <Intervenants temps={t} />
          </section>

          <div className="mobile-only direct__mobile-haut">
            <BoutonPartager titre={`Débat en direct · ${DIRECT.titre}`} />
            <Segment
              label="Vue du direct"
              valeur={onglet}
              onChange={setOnglet}
              options={[{ v: 'fil', label: 'Fil', icone: 'radio' }, { v: 'questions', label: 'Questions', icone: 'message-circle-question' }, { v: 'comparer', label: 'Comparer', icone: 'scale' }]}
              className="direct__onglets"
            />
          </div>

          <div className={cx('direct__fil', onglet !== 'fil' && 'mobile-hidden')}>
            <div className="direct__cartes">
            <CarteVerifDirect />
            <Link href={`/comparer/${DIRECT.comparaison.theme}/${DIRECT.comparaison.sujet}`} className="carte carte-pad encart-comparer desktop-only">
              <span className="pastille teinte-petrole"><Icon name="scale" size={20} /></span>
              <span>
                <span className="surtitre">Pendant le débat</span>
                <strong>Comparer les propositions sur l’emploi des jeunes</strong>
                <span className="lien-fleche">Ouvrir la comparaison <Icon name="arrow-right" size={16} /></span>
              </span>
            </Link>
            </div>
            <div className="mobile-only direct__fil-questions">
              <p className="direct__moderation"><Icon name="shield-check" size={16} /> Questions relues par la modération</p>
              <ul className="questions__liste">
                {questions.slice(0, 2).map((q) => (
                  <li key={q.id} className="question question--apercu">
                    <span className="question__initiale" aria-hidden>{q.pseudo === 'Anonyme' ? '?' : q.pseudo[0].toUpperCase()}</span>
                    <div className="question__haut">
                      <strong>{q.pseudo}</strong>
                      <span>{q.posee ? 'posée en direct' : q.il}</span>
                    </div>
                    <p>{q.texte}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="direct__barre-actions mobile-only">
            <Bouton variante="contour" icone="message-circle-question" onClick={() => (compte ? ouvrir({ type: 'question' }) : router.push('/debats/direct/rejoindre'))}>Poser une question</Bouton>
            <Bouton icone="hand" onClick={() => (compte ? ouvrir({ type: 'parole' }) : router.push('/debats/direct/rejoindre'))}>Lever la main</Bouton>
          </div>

          <div className={cx('mobile-only', onglet !== 'questions' && 'mobile-hidden')}>
            <Questions questions={questions} setQuestions={setQuestions} />
          </div>
          <div className={cx('mobile-only', onglet !== 'comparer' && 'mobile-hidden')}>
            <ComparerDirect />
          </div>
        </div>

        <aside className="carte direct__panneau desktop-only" aria-label="Questions et vérifications">
          <Segment label="Panneau" valeur={panneau} onChange={setPanneau} options={[{ v: 'questions', label: 'Questions', icone: 'message-circle-question' }, { v: 'verifs', label: 'Vérifs', icone: 'shield-check' }]} />
          {panneau === 'questions' ? (
            <Questions questions={questions} setQuestions={setQuestions} />
          ) : (
            <div className="verifs-direct">
              {verif && (
                <Link href={`/verifier/${verif.id}`} className="carte carte-pad carte-verif">
                  <span className="carte-verif__haut"><BadgeVerdict verdict={verif.verdict} /><span>à {DIRECT.verif.heure}</span></span>
                  <strong>{DIRECT.verif.citation}</strong>
                  <span className="muet">{verif.sources.length} sources officielles</span>
                </Link>
              )}
              <p className="note-tirage"><Icon name="shield-check" size={16} /> L’équipe vérifie les chiffres cités pendant le débat. Les fiches arrivent ici au fil de l’émission.</p>
              <Bouton variante="contour" icone="scan-search" pleine onClick={() => ouvrir({ type: 'demander-verif' })}>Demander une vérification</Bouton>
            </div>
          )}
        </aside>
      </div>
    </Page>
  );
}

/* ---------- D22 / M37 · Rejoindre le direct ---------- */

export function Rejoindre() {
  const router = useRouter();
  const { compte } = useStore();
  const [mode, setMode] = useState<'connexion' | 'inscription'>('connexion');
  useEffect(() => { if (compte) router.replace('/debats/direct'); }, [compte, router]);
  return (
    <Page className="rejoindre">
      <FilAriane miettes={[{ label: 'Débats', to: '/debats' }, { label: DIRECT.titre, to: '/debats/direct' }, { label: 'Rejoindre le direct' }]} />
      <div className="auth">
        <div className="auth__txt">
          <span className="puce puce--sombre"><span className="badge-direct__point" /> En direct · {DIRECT.titre} · {nombre(DIRECT.inscrits)} personnes</span>
          <h1 className="titre-page">{mode === 'connexion' ? 'Connecte-toi pour rejoindre le direct' : 'Crée ton compte pour rejoindre le direct'}</h1>
          <p className="auth__intro">Le chat, les questions aux candidat·es et les votes en direct sont réservés aux comptes vérifiés. C’est ce qui garde les échanges sûrs et représentatifs.</p>
          <ul className="avantages">
            <li><span className="pastille teinte-rose"><Icon name="lock" size={20} /></span><span><strong>Ton anonymat est protégé</strong>Tu apparais avec un pseudo de ton choix. Ton nom et ton e-mail ne sont jamais affichés, ni transmis aux partis ou aux candidat·es.</span></li>
            <li><span className="pastille teinte-sauge"><Icon name="shield-check" size={20} /></span><span><strong>Pas de bots, pas de faux comptes</strong>Chaque compte est vérifié à l’inscription : une personne, un compte. Les votes et les questions reflètent vraiment le public.</span></li>
            <li><span className="pastille teinte-petrole"><Icon name="users" size={20} /></span><span><strong>Des échanges respectueux</strong>Chaque participant·e accepte la charte. Les messages signalés sont relus par l’équipe de modération, en direct.</span></li>
          </ul>
          <p className="info-encart"><Icon name="info" size={16} /> Sans compte, tu peux toujours regarder les replays, consulter l’agenda et lire toutes les fiches.</p>
        </div>
        <FormulaireCompte mode={mode} setMode={setMode} apres={() => router.replace('/debats/direct')} direct />
      </div>
    </Page>
  );
}

/* ---------- M28 · Suivi d'un signalement ---------- */

export function SuiviSignalement() {
  const { signalements } = useStore();
  const hydrate = useHydrate();
  const motif = signalements.find((s) => s.motif)?.motif ?? 'Insulte ou harcèlement';
  const heure = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', ' h ');
  return (
    <Page className="suivi" etroite>
      <div className="suivi__haut">
        <span className="pastille pastille--grande teinte-sauge"><Icon name="circle-check" size={28} /></span>
        <h1 className="titre-page">Merci, c’est transmis</h1>
        <p>Un modérateur regarde ton signalement, souvent dans l’heure pendant un direct.</p>
      </div>
      <section className="carte carte-pad" aria-labelledby="h-suivi">
        <h2 className="sous-titre" id="h-suivi">Suivi</h2>
        <ol className="suivi__etapes">
          <li className="fait"><span><Icon name="check" size={14} /></span><strong>Reçu</strong><span>Aujourd’hui{hydrate && ` · ${heure}`}</span></li>
          <li className="en-cours"><span>2</span><strong>Examiné par un modérateur</strong><span>En cours</span></li>
          <li><span>3</span><strong>Décision communiquée</strong><span>Tu seras prévenu·e ici</span></li>
        </ol>
      </section>
      <section className="carte carte-pad" aria-labelledby="h-ton">
        <h2 className="sous-titre" id="h-ton">Ton signalement</h2>
        <p>Motif : {motif.toLowerCase()}</p>
        <p className="muet">Message du chat · Débat {DIRECT.titre}</p>
      </section>
      <div className="actions actions--colonne">
        <Bouton to="/debats/direct" icone="arrow-left" pleine>Revenir au direct</Bouton>
        <Bouton variante="contour" to="/methode/charte" pleine>Lire la charte de modération</Bouton>
        <Bouton variante="lien" to="/compte/signalements">Voir mes signalements</Bouton>
      </div>
    </Page>
  );
}

/* ---------- D10 / M20 · Replay ---------- */

export function Replay() {
  const { id } = useParams<{ id: string }>();
  const r = trouverReplay(id);
  const { toast } = useUI();
  const [t, setT] = useState(r?.chapitres[2]?.secondes ?? 0);
  const [seek, setSeek] = useState<number | undefined>(undefined);
  const [transcription, setTranscription] = useState(false);
  const onTemps = useCallback((x: number) => setT(x), []);
  if (!r) return <Introuvable />;
  const actif = [...r.chapitres].reverse().find((c) => c.secondes <= t) ?? r.chapitres[0];
  const theme = THEMES_PAR_ID[r.comparaison.theme as keyof typeof THEMES_PAR_ID];
  const aller = (s: number) => setSeek(s + Math.random() * 0.001);

  return (
    <Page className="replay">
      <FilAriane miettes={[{ label: 'Débats', to: '/debats' }, { label: `Replay · ${r.titre}` }]} />
      <div className="direct__grille">
        <div className="direct__principal">
          <Lecteur
            titre={`Replay · ${r.titre}`}
            image={r.image}
            duree={r.dureeSecondes}
            sousTitres={r.sousTitre}
            chapitres={r.chapitres.map((c) => c.secondes)}
            debut={r.chapitres[2]?.secondes ?? 0}
            onTemps={onTemps}
            temps={seek}
            className="lecteur--bord-mobile"
          />
          <header className="direct__entete">
            <p className="surtitre">Débat · {r.titre}</p>
            <h1 className="titre-page">{r.titre}</h1>
            <p className="direct__meta">Replay du {r.date} · {r.duree}</p>
            <div className="actions">
              <Bouton variante="contour" taille="sm" icone="file-text" onClick={() => setTranscription(true)}>Transcription</Bouton>
              <Bouton variante="contour" taille="sm" icone="download" onClick={() => toast('Replay disponible hors ligne (audio, 38 Mo)', 'download')}>Hors ligne</Bouton>
            </div>
          </header>

          <section aria-labelledby="h-verifs-replay">
            <h2 className="titre-section" id="h-verifs-replay">Vérifié pendant ce débat</h2>
            <ul className="grille-verifs">
              {r.verifs.map((x) => {
                const v = verification(x.fiche);
                if (!v) return null;
                return (
                  <li key={x.fiche}>
                    <Link href={`/verifier/${v.id}`} className="carte carte-pad carte-verif">
                      <span className="carte-verif__haut"><BadgeVerdict verdict={v.verdict} /><span>à {x.heure}</span></span>
                      <strong>{v.citation}</strong>
                      <span className="muet"><Icon name="library" size={14} /> {v.sources.length} sources officielles</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <Link href={`/comparer/${r.comparaison.theme}`} className="carte carte-pad encart-comparer">
            <span className="pastille teinte-petrole"><Icon name={theme?.icone ?? 'scale'} size={20} /></span>
            <span>
              <strong>Propositions citées pendant ce débat</strong>
              <span className="lien-fleche">Voir la comparaison {r.comparaison.label} <Icon name="arrow-right" size={16} /></span>
            </span>
          </Link>
        </div>

        <aside className="carte direct__panneau chapitres" aria-labelledby="h-chapitres">
          <h2 className="sous-titre" id="h-chapitres">Chapitres par thème <span className="compteur">{r.chapitres.length}</span></h2>
          <ol className="chapitres__liste">
            {r.chapitres.map((c) => (
              <li key={c.t}>
                <button type="button" className={cx('chapitre', c === actif && 'chapitre--actif')} onClick={() => aller(c.secondes)} aria-current={c === actif ? 'true' : undefined}>
                  <img src={c.image} alt="" loading="lazy" />
                  <span>
                    <span className="chapitre__t">{c.t}</span>
                    <strong>{c.titre}</strong>
                    {c === actif && <span className="etiquette etiquette--moutarde">En cours</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="note-tirage"><Icon name="timer" size={16} /> Chaque candidat a le même temps maximum par thème.</p>
          <section aria-label="Temps de parole du replay">
            <ul className="temps-replay">
              {r.intervenants.map((i) => {
                const c = CANDIDATS_PAR_ID[i.candidat];
                return <li key={i.candidat}><Portrait src={c.photo} taille={28} /><span>{nomComplet(c)}</span><strong>{i.minutes} min</strong></li>;
              })}
            </ul>
          </section>
        </aside>
      </div>

      <Feuille ouvert={transcription} onClose={() => setTranscription(false)} surTitre={`Replay · ${r.titre}`} surIcone="file-text" titre="Transcription" large>
        <ol className="transcription-replay">
          {r.chapitres.map((c) => (
            <li key={c.t}>
              <button type="button" onClick={() => { aller(c.secondes); setTranscription(false); }}>
                <span className="chapitre__t">{c.t}</span>
                <strong>{c.titre}</strong>
              </button>
              <p>{c.secondes === 0
                ? `Présentation des règles : ${r.intervenants.length} candidat·es, même temps de parole maximum par thème, questions du public relues avant publication.`
                : `Chaque candidat·e présente sa proposition sur « ${c.titre.toLowerCase()} », puis répond aux questions des jeunes invité·es.`}</p>
            </li>
          ))}
        </ol>
      </Feuille>
    </Page>
  );
}
