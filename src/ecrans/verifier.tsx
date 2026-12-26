'use client';
// Vérifier: D11/M14 search + recent checks + method, D12/M15 fact-check sheet.
import { useRef, useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import { BadgeVerdict, Bandeau, Bouton, BoutonPartager, FilAriane, Puce, Vide } from '../components/ui';
import { Page } from '../components/layout/Layout';
import { useUI } from '../state/ui';
import { useBascule } from '../lib/mouvement';
import { cx, norm, useEcranLarge } from '../lib/utils';
import { VERDICTS, VERIFICATIONS, verification, type Verdict, type Verification } from '../data/verifications';
import type { IconName } from '../components/icons/iconData';
import { replay } from '../data/debats';
import { Introuvable } from './divers';

/** One row per check: the verdict, the claim, and the answer in one sentence. */
function ListeVerifs({ liste, className }: { liste: Verification[]; className?: string }) {
  return (
    <ul className={cx('verifs', className)}>
      {liste.map((v) => (
        <li key={v.id}>
          <Link href={`/verifier/${v.id}`} className="verif">
            <span className="verif__verdict"><BadgeVerdict verdict={v.verdict} /></span>
            <strong className="verif__citation">{v.citation}</strong>
            <span className="verif__court">{v.court}</span>
            <span className="verif__meta"><span>{v.date}</span><span>{v.sources.length} sources</span></span>
            <Icon name="chevron-right" size={18} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

type Filtre = 'tout' | Exclude<Verdict, 'plutot-vrai'>;
const FILTRES: { v: Filtre; label: string; icone?: IconName }[] = [
  { v: 'tout', label: 'Tout' },
  { v: 'faux', label: 'Faux', icone: 'circle-x' },
  { v: 'imprecis', label: 'Imprécis', icone: 'circle-alert' },
  { v: 'vrai', label: 'Vrai', icone: 'circle-check' },
];
const filtrer = (f: Filtre) => VERIFICATIONS.filter((v) => f === 'tout' || v.verdict === f || (f === 'vrai' && v.verdict === 'plutot-vrai'));

const MOTS_VIDES = new Set(['le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'et', 'a', 'à', 'en', 'pour', 'il', 'faut', 'est', 'que', 'qui', 'se', 'on', 'pas', 'plus', 'ne']);

function rechercher(q: string): Verification[] {
  const mots = norm(q).replace(/https?:\/\/\S+/g, ' ').split(/[^a-z0-9%]+/).filter((m) => m.length > 1 && !MOTS_VIDES.has(m));
  if (!mots.length) return [];
  return VERIFICATIONS.map((v) => {
    const texte = norm(`${v.citation} ${v.vrai} ${v.origine}`);
    return { v, score: mots.filter((m) => texte.includes(m)).length / mots.length };
  })
    .filter((x) => x.score >= 0.5)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.v);
}

export function Verifier() {
  const { ouvrir } = useUI();
  const champ = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [resultat, setResultat] = useState<{ q: string; liste: Verification[] } | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('tout');
  const grand = useEcranLarge();
  const bascule = useBascule(filtre);
  const inconnue = resultat?.liste.length === 0;

  const soumettre = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setResultat({ q: q.trim(), liste: rechercher(q) });
  };
  const ecrire = (texte: string) => {
    setQ(texte);
    if (!texte) setResultat(null); // an empty field brings the recent checks back
  };
  const demander = (texte: string) => ouvrir({ type: 'demander-verif', texte: texte || undefined });

  return (
    <Page className="verifier">
      <Bandeau page="verifier" titre="Tu as vu passer une info ?" className="bandeau--carte-mobile">
        <form className="recherche-verif" onSubmit={soumettre} role="search">
          <label className="sr-only" htmlFor="verif-q">Lien ou phrase à vérifier</label>
          <span className="recherche-verif__champ">
            <Icon name="link" size={20} />
            <input ref={champ} id="verif-q" type="search" value={q} onChange={(e) => ecrire(e.target.value)} placeholder={grand ? 'Colle un lien TikTok, Instagram, X… ou écris une phrase' : 'Colle un lien ou écris une phrase…'} />
          </span>
          <Bouton type="submit" icone="scan-search">Vérifier</Bouton>
        </form>
      </Bandeau>

      <div className="mise-en-page-2col">
        <section className="carte panneau" aria-labelledby="h-liste">
          <div className="panneau__entete" aria-live="polite">
            {resultat ? (
              <>
                <h2 className="titre-section" id="h-liste">
                  {inconnue ? 'Aucune vérification trouvée' : resultat.liste.length > 1 ? `${resultat.liste.length} vérifications trouvées` : '1 vérification trouvée'}
                </h2>
                <Bouton variante="contour" taille="sm" icone="x" onClick={() => { ecrire(''); champ.current?.focus(); }}>Effacer la recherche</Bouton>
              </>
            ) : (
              <>
                <h2 className="titre-section" id="h-liste">Vérifié récemment</h2>
                <div className="puces puces--rail">
                  {FILTRES.map((f) => (
                    <Puce key={f.v} actif={filtre === f.v} onClick={() => setFiltre(f.v)} icone={f.icone} compte={filtrer(f.v).length}>{f.label}</Puce>
                  ))}
                </div>
              </>
            )}
          </div>
          {inconnue ? (
            <div className="verifier__inconnue">
              <Vide icone="scan-search" titre="On n’a pas encore vérifié cette info" texte="Envoie-la-nous : on répond en 48 h. C’est anonyme." />
              <Bouton icone="send" onClick={() => demander(resultat!.q)}>Demander une vérification</Bouton>
            </div>
          ) : (
            <ListeVerifs key={resultat ? 'resultat' : filtre} liste={resultat ? resultat.liste : filtrer(filtre)} className={bascule} />
          )}
        </section>

        <div className="col-laterale">
          {!inconnue && (
            <section className="carte carte-pad encart-demande" aria-labelledby="h-pas-encore">
              <span className="pastille teinte-petrole"><Icon name="send" size={20} /></span>
              <div>
                <h2 id="h-pas-encore">Pas encore vérifiée ?</h2>
                <p>Envoie-la-nous, on répond en 48 h. <span className="insecable">C’est anonyme.</span></p>
              </div>
              <Bouton variante="contour" pleine onClick={() => demander(q)}>Demander une vérification</Bouton>
            </section>
          )}
          <section className="carte carte-pad methode-verif" aria-labelledby="h-comment">
            <h2 id="h-comment">Comment on vérifie</h2>
            <ol className="etapes-methode">
              <li><span className="pastille teinte-rose"><Icon name="search" size={20} /></span>On cherche la source d’origine</li>
              <li><span className="pastille teinte-moutarde"><Icon name="library" size={20} /></span>On croise 2 sources officielles minimum</li>
              <li><span className="pastille teinte-sauge"><Icon name="scale" size={20} /></span>On publie le verdict et les sources</li>
            </ol>
            <Link href="/methode" className="lien-fleche">Notre méthode <Icon name="arrow-right" size={16} /></Link>
          </section>
        </div>
      </div>
    </Page>
  );
}

/* ---------- D12 / M15 · Fiche ---------- */

const ECHELLE: Verdict[] = ['faux', 'imprecis', 'plutot-vrai', 'vrai'];

export function FicheVerif() {
  const { id } = useParams<{ id: string }>();
  const v = verification(id);
  const { ouvrir } = useUI();
  if (!v) return <Introuvable />;
  // As many as fit next to the sheet
  const autres = VERIFICATIONS.filter((x) => x.id !== id).slice(0, (v.debat ? 2 : 4) + (v.sources.length > 2 ? 1 : 0));
  const r = v.debat ? replay(v.debat.replay) : undefined;

  return (
    <Page className="fiche-verif">
      <FilAriane miettes={[{ label: 'Vérifier', to: '/verifier' }, { label: 'Fiche' }]} />
      <div className="mise-en-page-2col">
        <article className="carte panneau panneau--fiche">
          <header className="panneau__section fiche-verif__tete">
            <p>
              <BadgeVerdict verdict={v.verdict} taille="lg" />
              <span className="mobile-only">Vérifiée le {v.dateLongue}</span>
            </p>
            <h1 className="titre-page">{v.citation}</h1>
            <div className="echelle" role="img" aria-label={`Verdict : ${VERDICTS[v.verdict].label}, sur une échelle de Faux à Vrai`}>
              {ECHELLE.map((e) => (
                <span key={e} className={cx('echelle__cran', e === v.verdict && `echelle__cran--actif echelle__cran--${e}`)}>{VERDICTS[e].label}</span>
              ))}
            </div>
          </header>
          <section className="panneau__section panneau__reponse" aria-labelledby="h-vrai">
            <h2 id="h-vrai"><Icon name="circle-check" size={20} /> Ce qui est vrai</h2>
            <p>{v.vrai}</p>
          </section>
          <div className="panneau__section panneau__duo">
            <section aria-labelledby="h-origine">
              <h2 id="h-origine"><Icon name="history" size={20} /> D’où vient l’info ?</h2>
              <p>{v.origine}</p>
            </section>
            <section aria-labelledby="h-sources">
              <h2 id="h-sources"><Icon name="library" size={20} /> Sources</h2>
              <ul className="liste-sources">
                {v.sources.map((s) => (
                  <li key={s.nom}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      <span className="pastille"><Icon name={s.icone} size={18} /></span>
                      <span><strong>{s.nom}</strong><span>{s.domaine}</span></span>
                      <Icon name="arrow-up-right" size={18} />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </article>

        <aside className="col-laterale">
          <section className="carte carte-pad fiche-verif__meta">
            <p><strong><Icon name="circle-check" size={20} /> Vérifié le {v.dateLongue}</strong><span>Par l’équipe de vérification</span></p>
            <div className="actions">
              <BoutonPartager titre={v.citation} />
              <Bouton variante="contour" taille="sm" icone="flag" onClick={() => ouvrir({ type: 'signaler-erreur', contexte: 'Fiche de vérification', titre: v.citation, verif: true })}>Signaler une erreur</Bouton>
            </div>
          </section>
          {v.debat && r && (
            <section className="carte carte-pad fiche-verif__vu desktop-only" aria-labelledby="h-vu">
              <h2 className="sous-titre" id="h-vu">Vu dans un débat</h2>
              <Link href={`/debats/replays/${r.id}`} className="vu-debat">
                <span className="vu-debat__img"><img src={r.image} alt="" loading="lazy" /><span className="vu-debat__duree">{r.duree}</span></span>
                <span><strong>{v.debat.label}</strong><span>Passage vérifié à {v.debat.heure}</span></span>
              </Link>
            </section>
          )}
          <section className="carte carte-pad desktop-only" aria-labelledby="h-autres">
            <h2 className="sous-titre" id="h-autres">Autres vérifications</h2>
            <ul className="liste-verifs">
              {autres.map((x) => (
                <li key={x.id}>
                  <Link href={`/verifier/${x.id}`}>
                    <BadgeVerdict verdict={x.verdict} />
                    <strong>{x.citation}</strong>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </Page>
  );
}
