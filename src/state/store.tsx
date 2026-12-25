// App state kept on this device (localStorage). No account is needed to read, compare or verify:
// the account only unlocks the live chat, questions and votes.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { CLE } from '../lib/demarrage';

export type Qualite = 'auto' | 'economie' | 'haute';

export type Preferences = {
  theme: 'clair' | 'sombre';
  texteAgrandi: boolean;
  sousTitres: boolean;
  audioSeul: boolean;
  qualite: Qualite;
  /** From 0 to 1, for every video. */
  volume: number;
  muet: boolean;
  rappelsDebats: boolean;
  reponsesVerifs: boolean;
};

export type Compte = { pseudo: string; email: string; depuis: string };

export type Signalement = {
  id: string;
  titre: string;
  detail: string;
  statut: 'En cours' | 'Corrigé' | 'Retiré' | 'Reçu';
  /** Reason picked when reporting a chat message (shown on the follow-up page). */
  motif?: string;
};

export type Etat = {
  prefs: Preferences;
  compte: Compte | null;
  etapes: boolean[];
  rappels: string[]; // debate ids or "date:<n>"
  enregistres: string[];
  signalements: Signalement[];
  recherches: string[];
  vues: Record<string, 'vue' | 'en-cours'>;
  utile: string[];
  onboarding: boolean;
};

const INITIAL: Etat = {
  prefs: {
    theme: 'clair',
    texteAgrandi: false,
    sousTitres: true,
    audioSeul: false,
    qualite: 'auto',
    volume: 1,
    muet: false,
    rappelsDebats: true,
    reponsesVerifs: true,
  },
  compte: null,
  etapes: [false, false, false, false],
  rappels: [],
  enregistres: [],
  signalements: [
    { id: 's1', titre: '« Le vote blanc annule l’élection »', detail: 'Demande de vérification, 14 oct.', statut: 'En cours' },
    { id: 's2', titre: 'Le second tour, comment ça marche ?', detail: 'Source obsolète signalée, 9 oct.', statut: 'Corrigé' },
    { id: 's3', titre: 'Message dans le débat Logement étudiant', detail: 'Propos insultant, 2 oct.', statut: 'Retiré' },
  ],
  recherches: ['procuration', 'second tour'],
  vues: { 'bases-du-scrutin': 'vue', 'qui-peut-se-presenter': 'vue', 'second-tour': 'en-cours' },
  utile: [],
  onboarding: false,
};

function charger(): Etat {
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return INITIAL;
    const lu = JSON.parse(brut) as Partial<Etat>;
    // Reports saved by an older version still hold the " · " separator.
    const signalements = (lu.signalements ?? INITIAL.signalements).map((s) => ({ ...s, detail: s.detail.replace(' · ', ', ') }));
    return { ...INITIAL, ...lu, signalements, prefs: { ...INITIAL.prefs, ...lu.prefs } };
  } catch {
    return INITIAL;
  }
}

type Api = Etat & {
  setPref: <K extends keyof Preferences>(k: K, v: Preferences[K]) => void;
  connecter: (c: Compte) => void;
  deconnecter: () => void;
  supprimerCompte: () => void;
  setPseudo: (p: string) => void;
  basculerEtape: (i: number) => void;
  basculer: (liste: 'rappels' | 'enregistres' | 'utile', id: string) => boolean;
  ajouterSignalement: (s: Omit<Signalement, 'id'>) => void;
  ajouterRecherche: (q: string) => void;
  effacerRecherches: () => void;
  marquerVue: (id: string, v: 'vue' | 'en-cours') => void;
  terminerOnboarding: () => void;
};

const Ctx = createContext<Api | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  // The pre-rendered page knows nothing about this device: start from INITIAL, then read localStorage.
  const [etat, setEtat] = useState<Etat>(INITIAL);
  const [charge, setCharge] = useState(false);

  useLayoutEffect(() => {
    setEtat(charger());
    setCharge(true);
  }, []);

  useEffect(() => {
    if (charge) localStorage.setItem(CLE, JSON.stringify(etat));
  }, [charge, etat]);

  // Theme and text size are applied to <html> so the whole page follows.
  useEffect(() => {
    if (!charge) return;
    const root = document.documentElement;
    root.dataset.theme = etat.prefs.theme;
    root.dataset.texte = etat.prefs.texteAgrandi ? 'agrandi' : 'standard';
    document.querySelectorAll('meta[name="theme-color"]:not([media*="max-width"])').forEach((m) => m.setAttribute('content', etat.prefs.theme === 'sombre' ? '#1a120f' : '#f7f1e6'));
  }, [charge, etat.prefs.theme, etat.prefs.texteAgrandi]);

  const setPref = useCallback(<K extends keyof Preferences>(k: K, v: Preferences[K]) => {
    setEtat((e) => ({ ...e, prefs: { ...e.prefs, [k]: v } }));
  }, []);

  const basculer = useCallback((liste: 'rappels' | 'enregistres' | 'utile', id: string) => {
    let ajoute = false;
    setEtat((e) => {
      const has = e[liste].includes(id);
      ajoute = !has;
      return { ...e, [liste]: has ? e[liste].filter((x) => x !== id) : [...e[liste], id] };
    });
    return ajoute;
  }, []);

  const api = useMemo<Api>(
    () => ({
      ...etat,
      setPref,
      basculer,
      connecter: (c) => setEtat((e) => ({ ...e, compte: c })),
      deconnecter: () => setEtat((e) => ({ ...e, compte: null })),
      supprimerCompte: () => setEtat((e) => ({ ...INITIAL, prefs: e.prefs, onboarding: true, signalements: [] })),
      setPseudo: (p) => setEtat((e) => (e.compte ? { ...e, compte: { ...e.compte, pseudo: p } } : e)),
      basculerEtape: (i) => setEtat((e) => ({ ...e, etapes: e.etapes.map((x, j) => (j === i ? !x : x)) })),
      ajouterSignalement: (s) =>
        setEtat((e) => ({ ...e, signalements: [{ ...s, id: `s${Date.now()}` }, ...e.signalements] })),
      ajouterRecherche: (q) =>
        setEtat((e) => ({ ...e, recherches: [q, ...e.recherches.filter((x) => x !== q)].slice(0, 5) })),
      effacerRecherches: () => setEtat((e) => ({ ...e, recherches: [] })),
      marquerVue: (id, v) =>
        setEtat((e) => (e.vues[id] === v || (e.vues[id] === 'vue' && v === 'en-cours') ? e : { ...e, vues: { ...e.vues, [id]: v } })),
      terminerOnboarding: () => setEtat((e) => ({ ...e, onboarding: true })),
    }),
    [etat, setPref, basculer],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
