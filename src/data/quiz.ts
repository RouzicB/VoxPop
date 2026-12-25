// "Qui propose ça ?" (/quiz): 30 real proposals, 3 per candidate, so that everyone comes up as often.
// The two other candidates are drawn among those who say something else on the same subject:
// `sauf` lists the ones whose position is too close, or not known to be different.
import { CODES, trouverSujet, type Code, type Sujet, type Theme } from './themes';
import type { CandidatId } from './candidats';

type Ligne = [theme: string, sujet: string, qui: Code, sauf?: Code[]];

const LIGNES: Ligne[] = [
  ['logement', 'loyers', 'GA', ['ND']],
  ['europe', 'defense', 'ND', ['MLP', 'JLM', 'FR']],
  ['climat', 'transports', 'FR', ['RG']],
  ['numerique', 'intelligence-artificielle', 'BR'],
  ['pouvoir-achat', 'factures-d-energie', 'JLM', ['FR', 'NA']],
  ['emploi', 'jeunes-et-premier-emploi', 'MLP'],
  ['europe', 'defense', 'EP'],
  ['immigration', 'travail-et-regularisation', 'NA', ['RG', 'JLM', 'FR']],
  ['climat', 'transports', 'RG', ['FR']],
  ['sante', 'trouver-un-medecin', 'EZ', ['JLM']],

  ['democratie', 'referendum', 'GA'],
  ['retraites', 'financement-des-retraites', 'ND', ['GA', 'EP']],
  ['etudes', 'enseignants', 'FR', ['NA', 'JLM']],
  ['numerique', 'reseaux-sociaux', 'BR'],
  ['immigration', 'entree-et-sejour', 'JLM', ['NA', 'RG', 'FR']],
  ['sante', 'trouver-un-medecin', 'MLP', ['GA']],
  ['logement', 'devenir-proprietaire', 'EP'],
  ['numerique', 'intelligence-artificielle', 'NA', ['FR', 'EP']],
  ['etudes', 'college-et-lycee', 'RG', ['JLM', 'FR']],
  ['pouvoir-achat', 'factures-d-energie', 'EZ', ['MLP', 'NA']],

  ['etudes', 'college-et-lycee', 'GA', ['BR', 'EZ', 'MLP']],
  ['etudes', 'college-et-lycee', 'ND', ['FR', 'BR']],
  ['sante', 'hopital', 'FR', ['JLM', 'NA']],
  ['emploi', 'jeunes-et-premier-emploi', 'BR', ['EZ']],
  ['emploi', 'temps-de-travail', 'JLM', ['NA', 'FR']],
  ['emploi', 'assurance-chomage', 'MLP'],
  ['sante', 'trouver-un-medecin', 'EP', ['BR']],
  ['democratie', 'service-national', 'NA'],
  ['europe', 'union-europeenne', 'RG', ['GA']],
  ['numerique', 'intelligence-artificielle', 'EZ', ['GA']],
];

export type Question = { theme: Theme; sujet: Sujet; qui: CandidatId; autres: CandidatId[] };

export const QUESTIONS: Question[] = LIGNES.map(([t, s, code, sauf = []]) => {
  const { theme, sujet } = trouverSujet(t, s)!;
  const qui = CODES[code];
  const exclus = new Set([qui, ...sauf.map((c) => CODES[c])]);
  return { theme, sujet, qui, autres: Object.values(CODES).filter((id) => !exclus.has(id) && sujet.propositions[id]) };
});
