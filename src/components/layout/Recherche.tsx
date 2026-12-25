// Search (D18 palette on desktop, M21 full screen on mobile). History stays on this device.
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/iconData';
import { useUI } from '../../state/ui';
import { useStore } from '../../state/store';
import { bloquerDefilement, useSortie } from '../../lib/mouvement';
import { norm } from '../../lib/utils';
import { THEMES, nbSujets } from '../../data/themes';
import { CANDIDATS, nomComplet, partiDe } from '../../data/candidats';
import { SHORTS, VIDEOS, dureeLongue, sujetDeVideo } from '../../data/comprendre';
import { GLOSSAIRE } from '../../data/glossaire';
import { VERIFICATIONS, VERDICTS } from '../../data/verifications';
import { LOIS } from '../../data/senat';
import { PRESENTATIONS_PARTIS } from '../../data/partis';
import { DIRECT } from '../../data/debats';

type Resultat = { titre: string; detail: string; to: string; icone: IconName; groupe: string; motsCles?: string };

function index(): Resultat[] {
  const r: Resultat[] = [];
  for (const t of THEMES) {
    r.push({ titre: t.titre, detail: `${nbSujets(t)} à comparer`, to: `/comparer/${t.id}`, icone: t.icone, groupe: 'Comparer', motsCles: 'thème' });
    for (const s of t.sujets)
      r.push({ titre: `${t.titre} : ${s.titre}`, detail: `${CANDIDATS.length} candidats à comparer`, to: `/comparer/${t.id}/${s.id}`, icone: 'scale', groupe: 'Comparer', motsCles: Object.values(s.propositions).join(' ') });
  }
  for (const c of CANDIDATS)
    r.push({ titre: nomComplet(c), detail: partiDe(c).nom, to: `/candidats/${c.id}`, icone: 'user-round', groupe: 'Candidats', motsCles: 'candidat candidate' });
  for (const v of VIDEOS)
    r.push({ titre: v.titre, detail: `Décryptage de ${dureeLongue(v.duree)}`, to: `/decryptages/${v.id}`, icone: 'circle-play', groupe: 'Vidéos', motsCles: `vidéo ${v.resume} ${sujetDeVideo(v.id)?.titre ?? ''}` });
  for (const s of SHORTS)
    r.push({ titre: s.titre, detail: `Short de ${dureeLongue(s.duree)}`, to: `/shorts/${s.id}`, icone: 'circle-play', groupe: 'Vidéos', motsCles: `vidéo short ${s.description}` });
  for (const m of GLOSSAIRE)
    r.push({ titre: m.mot, detail: m.court, to: `/glossaire#${m.slug}`, icone: 'book-open', groupe: 'Glossaire', motsCles: `glossaire ${m.alias?.join(' ') ?? ''}` });
  r.push({ titre: 'Teste tes connaissances', detail: 'Quiz de 10 questions : qui propose ça ?', to: '/quiz', icone: 'lightbulb', groupe: 'Comprendre', motsCles: 'quiz jeu test question propositions candidats' });
  for (const v of VERIFICATIONS)
    r.push({ titre: v.citation, detail: `Verdict : ${VERDICTS[v.verdict].label.toLowerCase()}`, to: `/verifier/${v.id}`, icone: 'shield-check', groupe: 'Vérifier', motsCles: 'vérifier' });
  for (const l of LOIS)
    r.push({ titre: l.titre, detail: `Scrutin n° ${l.numero} au Sénat`, to: `/comprendre/senat/${l.id}`, icone: 'landmark', groupe: 'Comprendre' });
  for (const p of PRESENTATIONS_PARTIS)
    r.push({ titre: p.nom, detail: 'Présentation du parti politique', to: `/comprendre/partis/${p.slug}`, icone: 'flag', groupe: 'Comprendre' });
  r.push({ titre: `Débat : ${DIRECT.titre}`, detail: 'Débat d’exemple en direct', to: '/debats/direct', icone: 'radio', groupe: 'Débats' });
  return r;
}

const POPULAIRES: Resultat[] = [
  { titre: 'Emploi des jeunes', detail: 'Débat d’exemple en direct', to: '/debats/direct', icone: 'radio', groupe: '' },
  { titre: 'Logement : qui propose quoi ?', detail: `${CANDIDATS.length} candidats à comparer`, to: '/comparer/logement/loyers', icone: 'scale', groupe: '' },
  { titre: 'Vérifier une info vue sur les réseaux', detail: 'Colle un lien ou une phrase', to: '/verifier', icone: 'shield-check', groupe: '' },
];

export function Recherche() {
  return useUI().recherche ? <Panneau /> : null;
}

function Panneau() {
  const { setRecherche } = useUI();
  const { recherches, ajouterRecherche, effacerRecherches } = useStore();
  const [q, setQ] = useState('');
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const fond = useRef<HTMLDivElement>(null);
  const tout = useMemo(index, []);

  useSortie(fond);

  useLayoutEffect(() => {
    const debloquer = bloquerDefilement();
    input.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setRecherche(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      debloquer();
    };
  }, [setRecherche]);

  const resultats = useMemo(() => {
    const n = norm(q.trim());
    if (n.length < 2) return [];
    const mots = n.split(/\s+/);
    return tout
      .map((r) => {
        const titre = norm(r.titre);
        const reste = norm(`${r.detail} ${r.motsCles ?? ''}`);
        if (!mots.every((m) => titre.includes(m) || reste.includes(m))) return null;
        return { r, score: (titre.startsWith(n) ? 3 : 0) + (titre.includes(n) ? 2 : 0) + mots.filter((m) => titre.includes(m)).length };
      })
      .filter((x): x is { r: Resultat; score: number } => !!x)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.r);
  }, [q, tout]);

  const aller = (to: string, terme?: string) => {
    if (terme) ajouterRecherche(terme);
    setRecherche(false);
    if (to.includes('#') && to.startsWith(`${window.location.pathname}#`)) {
      // Same page, other anchor: the router does not announce it, useAncre() needs the event.
      window.history.pushState(null, '', to);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      return;
    }
    router.push(to);
  };

  const groupes = [...new Set(resultats.map((r) => r.groupe))];

  return createPortal(
    <div ref={fond} className="recherche-fond" onMouseDown={(e) => e.target === e.currentTarget && setRecherche(false)}>
      <div className="recherche" role="dialog" aria-modal="true" aria-label="Rechercher">
        <form
          className="recherche__champ"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (resultats[0]) aller(resultats[0].to, q.trim());
          }}
        >
          <Icon name="search" size={20} />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un thème, un candidat, un mot…"
            aria-label="Rechercher"
            autoComplete="off"
          />
          <button type="button" className="recherche__fermer" onClick={() => setRecherche(false)}>
            <span className="desktop-only"><kbd>Échap</kbd></span>
            <span className="mobile-only">Annuler</span>
          </button>
        </form>

        <div className="recherche__corps">
          {q.trim().length < 2 ? (
            <>
              {recherches.length > 0 && (
                <section>
                  <div className="recherche__entete">
                    <h2>Recherches récentes</h2>
                    <button type="button" onClick={effacerRecherches}>Effacer</button>
                  </div>
                  <ul className="recherche__liste">
                    {recherches.map((r) => (
                      <li key={r}>
                        <button type="button" className="recherche__item" onClick={() => setQ(r)}>
                          <span className="recherche__pastille recherche__pastille--moutarde"><Icon name="history" size={18} /></span>
                          <span className="recherche__txt"><strong>{r}</strong></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <section>
                <div className="recherche__entete">
                  <h2><Icon name="trending-up" size={16} /> Sujets populaires</h2>
                </div>
                <ul className="recherche__liste">
                  {POPULAIRES.map((r) => (
                    <li key={r.titre}>
                      <button type="button" className="recherche__item" onClick={() => aller(r.to)}>
                        <span className="recherche__pastille"><Icon name={r.icone} size={18} /></span>
                        <span className="recherche__txt"><strong>{r.titre}</strong><span>{r.detail}</span></span>
                        <Icon name="chevron-right" size={18} className="recherche__chevron" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          ) : resultats.length === 0 ? (
            <div className="recherche__vide">
              <p><strong>Aucun résultat pour « {q} »</strong></p>
              <p>Essaie un autre mot : loyer, bourse, stage, procuration…</p>
            </div>
          ) : (
            groupes.map((g) => (
              <section key={g}>
                <div className="recherche__entete"><h2>{g}</h2></div>
                <ul className="recherche__liste">
                  {resultats.filter((r) => r.groupe === g).map((r) => (
                    <li key={r.to + r.titre}>
                      <button type="button" className="recherche__item" onClick={() => aller(r.to, q.trim())}>
                        <span className="recherche__pastille"><Icon name={r.icone} size={18} /></span>
                        <span className="recherche__txt"><strong>{r.titre}</strong><span>{r.detail}</span></span>
                        <Icon name="chevron-right" size={18} className="recherche__chevron" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
        <p className="recherche__pied">
          <Icon name="lock" size={16} />
          Ton historique reste sur cet appareil.
        </p>
      </div>
    </div>,
    document.body,
  );
}
