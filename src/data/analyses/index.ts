// Analysis of every proposal. Read on the server only: this much text must stay out of the browser bundle.
import type { CandidatId } from '../candidats';
import { CODES, type Code, type ThemeId } from '../themes';
import { CLIMAT } from './climat';
import { DEMOCRATIE } from './democratie';
import { EMPLOI } from './emploi';
import { ETUDES } from './etudes';
import { EUROPE } from './europe';
import { COUTS, type AnalysesTheme } from './format';
import { IMMIGRATION } from './immigration';
import { LOGEMENT } from './logement';
import { NUMERIQUE } from './numerique';
import { POUVOIR_ACHAT } from './pouvoir-achat';
import { RETRAITES } from './retraites';
import { SANTE } from './sante';
import { SECURITE } from './securite';

const ANALYSES: Record<ThemeId, AnalysesTheme> = {
  logement: LOGEMENT,
  'pouvoir-achat': POUVOIR_ACHAT,
  sante: SANTE,
  etudes: ETUDES,
  emploi: EMPLOI,
  retraites: RETRAITES,
  securite: SECURITE,
  immigration: IMMIGRATION,
  democratie: DEMOCRATIE,
  climat: CLIMAT,
  numerique: NUMERIQUE,
  europe: EUROPE,
};

export type SourceLien = { texte: string; date: string; url: string };

export type Analyse = {
  pourToi: string;
  ailleurs: string;
  avantages: string[];
  limites: string[];
  cout: string;
  repere: { texte: string; source: string; url: string } | null;
  sources: SourceLien[];
};

/** Null while a new proposal has no analysis yet. */
export function analyse(theme: ThemeId, sujet: string, candidat: CandidatId): Analyse | null {
  const a = ANALYSES[theme][sujet];
  const code = (Object.keys(CODES) as Code[]).find((c) => CODES[c] === candidat);
  const ligne = code && a?.lignes[code];
  if (!ligne) return null;
  const [pourToi, a1, a2, l1, l2, cout, sources] = ligne;
  return {
    pourToi,
    ailleurs: a.ailleurs,
    avantages: [a1, a2],
    limites: [l1, l2],
    cout: COUTS[cout],
    repere: a.repere ? { texte: a.repere[0], source: a.repere[1], url: a.repere[2] } : null,
    sources: sources.map(([texte, date, url]) => ({ texte, date, url })),
  };
}
