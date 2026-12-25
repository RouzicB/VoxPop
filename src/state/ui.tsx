// Transient UI: toasts, the glossary bubble, the search panel, dialogs and the live audio mini-player.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import type { IconName } from '../components/icons/iconData';

export type Toast = { id: number; texte: string; icone: IconName; action?: { label: string; onClick: () => void } };

export type Dialogue =
  | { type: 'signaler-message'; auteur: string; il: string; texte: string }
  | { type: 'signaler-erreur'; contexte: string; titre: string; verif?: boolean }
  | { type: 'reglages-lecture' }
  | { type: 'pseudo' }
  | { type: 'supprimer-compte' }
  | { type: 'accessibilite' }
  | { type: 'demander-verif'; texte?: string }
  | { type: 'question' }
  | { type: 'parole' }
  | { type: 'autres-candidats'; titre: string; ids: string[]; theme: string; sujet: string };

type Api = {
  toasts: Toast[];
  toast: (texte: string, icone?: IconName, action?: Toast['action']) => void;
  fermerToast: (id: number) => void;
  glossaire: string | null;
  ouvrirMot: (slug: string) => void;
  fermerMot: () => void;
  recherche: boolean;
  setRecherche: (v: boolean) => void;
  dialogue: Dialogue | null;
  ouvrir: (d: Dialogue) => void;
  fermer: () => void;
  direct: boolean;
  setDirect: (v: boolean) => void;
};

const Ctx = createContext<Api | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [glossaire, setGlossaire] = useState<string | null>(null);
  const [recherche, setRecherche] = useState(false);
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [direct, setDirect] = useState(false);
  const n = useRef(0);

  const fermerToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (texte: string, icone: IconName = 'circle-check', action?: Toast['action']) => {
      const id = ++n.current;
      setToasts((t) => [...t.slice(-2), { id, texte, icone, action }]);
      window.setTimeout(() => fermerToast(id), 3800);
    },
    [fermerToast],
  );

  const api = useMemo<Api>(
    () => ({
      toasts,
      toast,
      fermerToast,
      glossaire,
      ouvrirMot: setGlossaire,
      fermerMot: () => setGlossaire(null),
      recherche,
      setRecherche,
      dialogue,
      ouvrir: setDialogue,
      fermer: () => setDialogue(null),
      direct,
      setDirect,
    }),
    [toasts, toast, fermerToast, glossaire, recherche, dialogue, direct],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useUI() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useUI outside UIProvider');
  return v;
}
