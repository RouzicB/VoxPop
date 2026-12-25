'use client';
// Vérifier: D11/M14 search + recent checks + method, D12/M15 fact-check sheet.
import { useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import { BadgeVerdict, Bandeau, Bouton, BoutonPartager, FilAriane, Puce, Vide } from '../components/ui';
import { Page } from '../components/layout/Layout';
import { useUI } from '../state/ui';
import { useBascule } from '../lib/mouvement';
import { cx, norm, useEcranLarge } from '../lib/utils';
import { VERDICTS, VERIFICATIONS, verification, type Verdict, type Verification } from '../data/verifications';
import { replay } from '../data/debats';
import { Introuvable } from './divers';

function CarteVerif({ v }: { v: Verification }) {
  return (
    <Link href={`/verifier/${v.id}`} className="carte carte-pad carte-verif">
      <span className="carte-verif__haut">
        <BadgeVerdict verdict={v.verdict} />
        <span className="carte-verif__date">{v.date}</span>
        <Icon name="chevron-right" size={18} className="carte-verif__chevron" />
      </span>
      <strong>{v.citation}</strong>
      <span className="muet carte-verif__sources"><Icon name="library" size={14} /> {v.sources.length} sources officielles</span>
      <span className="muet carte-verif__resume">Vérifiée le {v.date} avec {v.sources.length} sources</span>
    </Link>
  );
}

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
  const [q, setQ] = useState('');
  const [resultat, setResultat] = useState<{ q: string; liste: Verification[] } | null>(null);
  const [filtre, setFiltre] = useState<'tout' | Verdict>('tout');
  const grand = useEcranLarge();
  const bascule = useBascule(filtre);
  const recentes = VERIFICATIONS.filter((v) => filtre === 'tout' || v.verdict === filtre || (filtre === 'vrai' && v.verdict === 'plutot-vrai'));

  const soumettre = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setResultat({ q: q.trim(), liste: rechercher(q) });
  };

  return (
    <Page className="verifier">
      <Bandeau titre="Tu as vu passer une info ?" intro="Colle un lien ou écris la phrase : on te dit si elle a déjà été vérifiée." motif="nuit" etroit className="bandeau--carte-mobile">
        <form className="recherche-verif" onSubmit={soumettre} role="search">
          <label className="sr-only" htmlFor="verif-q">Lien ou phrase à vérifier</label>
          <span className="recherche-verif__champ">
            <Icon name="link" size={20} />
            <input id="verif-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={grand ? 'Colle un lien TikTok, Instagram, X… ou écris une phrase' : 'Colle un lien ou écris une phrase…'} />
          </span>
          <Bouton type="submit" icone="scan-search">Vérifier</Bouton>
        </form>
      </Bandeau>

      {resultat && (
        <section className="resultats-verif" aria-live="polite" aria-labelledby="h-resultat">
          <h2 className="titre-section" id="h-resultat">
            {resultat.liste.length ? `${resultat.liste.length} vérification${resultat.liste.length > 1 ? 's' : ''} pour « ${resultat.q} »` : 'Pas encore vérifiée'}
          </h2>
          {resultat.liste.length ? (
            <ul className="grille-verifs">{resultat.liste.map((v) => <li key={v.id}><CarteVerif v={v} /></li>)}</ul>
          ) : (
            <div className="carte carte-pad">
              <Vide icone="scan-search" titre="On n’a pas encore vérifié cette info" texte="Envoie-la-nous : on répond en 48 h. C’est anonyme." />
              <Bouton icone="send" onClick={() => ouvrir({ type: 'demander-verif', texte: resultat.q })}>Demander une vérification</Bouton>
            </div>
          )}
        </section>
      )}

      <section aria-labelledby="h-recent">
        <div className="entete-section">
          <h2 className="titre-section" id="h-recent">Vérifié récemment</h2>
        </div>
        <div className="puces puces--rail">
          <Puce actif={filtre === 'tout'} onClick={() => setFiltre('tout')}>Tout</Puce>
          <Puce actif={filtre === 'faux'} onClick={() => setFiltre('faux')} icone="circle-x">Faux</Puce>
          <Puce actif={filtre === 'imprecis'} onClick={() => setFiltre('imprecis')} icone="circle-alert">Imprécis</Puce>
          <Puce actif={filtre === 'vrai'} onClick={() => setFiltre('vrai')} icone="circle-check">Vrai</Puce>
        </div>
        <ul key={filtre} className={cx('grille-verifs grille-verifs--3 grille-verifs--groupe', bascule)}>
          {recentes.slice(0, 3).map((v) => <li key={v.id}><CarteVerif v={v} /></li>)}
        </ul>
      </section>

      <div className="verifier__bas">
        <section className="methode-verif" aria-labelledby="h-comment">
          <div className="entete-section">
            <h2 className="titre-section" id="h-comment">Comment on vérifie</h2>
            <Link href="/methode" className="tout-voir"><span className="desktop-only">Notre méthode</span><span className="mobile-only">Méthode</span> <Icon name="chevron-right" size={16} /></Link>
          </div>
          <ol className="etapes-methode">
            <li className="carte"><Icon name="search" size={20} /><strong>1. On cherche la source<span className="desktop-only"> d’origine</span></strong></li>
            <li className="carte"><Icon name="library" size={20} /><strong>2. On croise 2 sources<span className="desktop-only"> officielles</span> minimum</strong></li>
            <li className="carte"><Icon name="scale" size={20} /><strong>3. On publie le verdict<span className="desktop-only"> et les sources</span></strong></li>
          </ol>
        </section>

        <section className="carte carte-pad encart-demande" aria-labelledby="h-pas-encore">
          <span className="pastille pastille--grande teinte-petrole"><Icon name="send" size={22} /></span>
          <div>
            <h2 id="h-pas-encore">Pas encore vérifiée ?</h2>
            <p>Envoie-la-nous, on répond en 48 h.<span className="desktop-only"> C’est anonyme.</span></p>
          </div>
          <Bouton variante="contour" pleine className="desktop-only" onClick={() => ouvrir({ type: 'demander-verif', texte: q || undefined })}>Demander une vérification</Bouton>
          <button type="button" className="encart-demande__mobile mobile-only" aria-label="Demander une vérification" onClick={() => ouvrir({ type: 'demander-verif', texte: q || undefined })}>
            <Icon name="chevron-right" size={20} />
          </button>
        </section>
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
  const autres = useMemo(() => VERIFICATIONS.filter((x) => x.id !== id).slice(0, 2), [id]);
  if (!v) return <Introuvable />;
  const r = v.debat ? replay(v.debat.replay) : undefined;

  return (
    <Page className="fiche-verif">
      <FilAriane miettes={[{ label: 'Vérifier', to: '/verifier' }, { label: 'Fiche' }]} />
      <div className="mise-en-page-2col">
        <article className="col-principale">
          <BadgeVerdict verdict={v.verdict} taille="lg" />
          <h1 className="titre-page fiche-verif__citation">{v.citation}</h1>
          <p className="fiche-verif__date mobile-only">Vérifiée le {v.dateLongue}, 1 min de lecture</p>
          <div className="echelle" role="img" aria-label={`Verdict : ${VERDICTS[v.verdict].label}, sur une échelle de Faux à Vrai`}>
            {ECHELLE.map((e) => (
              <span key={e} className={cx('echelle__cran', `echelle__cran--${e}`, e === v.verdict && 'echelle__cran--actif')}>{VERDICTS[e].label}</span>
            ))}
          </div>
          <section className="carte carte-pad bloc-fiche" aria-labelledby="h-vrai">
            <h2 id="h-vrai"><Icon name="circle-check" size={20} /> Ce qui est vrai</h2>
            <p>{v.vrai}</p>
          </section>
          <section className="carte carte-pad bloc-fiche" aria-labelledby="h-origine">
            <h2 id="h-origine"><Icon name="history" size={20} /> D’où vient l’info ?</h2>
            <p>{v.origine}</p>
          </section>
          <section aria-labelledby="h-sources">
            <h2 className="titre-section" id="h-sources">Sources</h2>
            <ul className="carte liste-sources">
              {v.sources.map((s) => (
                <li key={s.nom}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    <span className="pastille teinte-petrole"><Icon name={s.icone} size={18} /></span>
                    <span><strong>{s.nom}</strong><span>{s.domaine}</span></span>
                    <Icon name="arrow-up-right" size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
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
              <h2 className="surtitre" id="h-vu">Vu dans un débat</h2>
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
