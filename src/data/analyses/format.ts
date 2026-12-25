// Shape of the proposal analyses. Same frame for every candidate: what it changes for you,
// two advantages, two limits, who pays, and the document the proposal comes from.
import type { Code } from '../themes';

export const COUTS = {
  D: 'Dépense publique en plus',
  E: 'Dépense publique en moins',
  G: 'Recettes publiques en plus',
  R: 'Recettes publiques en moins',
  F: 'Peu de coût public',
  P: 'Payé surtout par le privé',
  I: 'Effet incertain sur les comptes',
} as const;

export type Cout = keyof typeof COUTS;

/** Document, date, address. */
export type Source = [texte: string, date: string, url: string];

/** What it changes for you, two advantages, two limits, cost, sources. */
export type Ligne = [pourToi: string, avantage1: string, avantage2: string, limite1: string, limite2: string, cout: Cout, sources: Source[]];

/** One figure per subject, with its source. */
export type Repere = [texte: string, source: string, url: string];

/** The figure and the precedent are the same for the 10 candidates: nobody gets a kinder context. */
export type AnalysesSujet = { repere?: Repere; ailleurs: string; lignes: Partial<Record<Code, Ligne>> };
export type AnalysesTheme = Record<string, AnalysesSujet>;
