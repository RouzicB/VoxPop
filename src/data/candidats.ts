// Candidates (fictional people for the prototype) and the parties they belong to.
// Same photo, same format, same place for everyone: the order is shuffled on every visit.

import inesHaddad from '../assets/candidats/ines-haddad.webp';
import thomasLefevre from '../assets/candidats/thomas-lefevre.webp';
import claireVasseur from '../assets/candidats/claire-vasseur.webp';
import antoineDelmas from '../assets/candidats/antoine-delmas.webp';
import heleneMarchal from '../assets/candidats/helene-marchal.webp';
import julienMorel from '../assets/candidats/julien-morel.webp';
import sophieCastel from '../assets/candidats/sophie-castel.webp';
import laurentPichon from '../assets/candidats/laurent-pichon.webp';
import mathieuGarnier from '../assets/candidats/mathieu-garnier.webp';
import nathalieGiraud from '../assets/candidats/nathalie-giraud.webp';
import melanieFerrand from '../assets/candidats/melanie-ferrand.webp';
import yannLeGoff from '../assets/candidats/yann-le-goff.webp';

import psMark from '../assets/partis/ps-mark.webp';
import lrMark from '../assets/partis/lr-mark.webp';
import lfiMark from '../assets/partis/lfi-mark.webp';
import reconqueteMark from '../assets/partis/reconquete-mark.webp';
import renaissanceMark from '../assets/partis/renaissance-mark.webp';
import ecologistesMark from '../assets/partis/ecologistes-mark.webp';
import horizonsMark from '../assets/partis/horizons-mark.webp';
import dlfMark from '../assets/partis/dlf-mark.webp';
import rnMark from '../assets/partis/rn-mark.webp';
import pcfMark from '../assets/partis/pcf-mark.webp';
import loMark from '../assets/partis/lo-mark.webp';
import npaMark from '../assets/partis/npa-mark.webp';

import psLogo from '../assets/partis/ps.webp';
import lrLogo from '../assets/partis/lr.webp';
import lfiLogo from '../assets/partis/lfi.webp';
import reconqueteLogo from '../assets/partis/reconquete.webp';
import renaissanceLogo from '../assets/partis/renaissance.webp';
import ecologistesLogo from '../assets/partis/ecologistes.webp';
import horizonsLogo from '../assets/partis/horizons.webp';
import dlfLogo from '../assets/partis/dlf.webp';
import rnLogo from '../assets/partis/rn.webp';
import pcfLogo from '../assets/partis/pcf.webp';
import loLogo from '../assets/partis/lo.webp';
import npaLogo from '../assets/partis/npa.webp';

export type PartiId =
  | 'ps'
  | 'lr'
  | 'lfi'
  | 'reconquete'
  | 'renaissance'
  | 'ecologistes'
  | 'horizons'
  | 'dlf'
  | 'rn'
  | 'pcf'
  | 'lo'
  | 'npa';

export type Parti = {
  id: PartiId;
  nom: string;
  sigle: string;
  /** Square mark shown on candidate cards. */
  embleme: string;
  /** Official wide logo. */
  logo: string;
  /** Background of the logo file when it is not white, so that the frame blends with it. */
  logoFond?: string;
};

export const PARTIS: Record<PartiId, Parti> = {
  ps: { id: 'ps', nom: 'Parti socialiste', sigle: 'PS', embleme: psMark.src, logo: psLogo.src },
  lr: { id: 'lr', nom: 'Les Républicains', sigle: 'LR', embleme: lrMark.src, logo: lrLogo.src },
  lfi: { id: 'lfi', nom: 'La France insoumise', sigle: 'LFI', embleme: lfiMark.src, logo: lfiLogo.src },
  reconquete: { id: 'reconquete', nom: 'Reconquête', sigle: 'REC', embleme: reconqueteMark.src, logo: reconqueteLogo.src },
  renaissance: { id: 'renaissance', nom: 'Renaissance', sigle: 'RE', embleme: renaissanceMark.src, logo: renaissanceLogo.src },
  ecologistes: { id: 'ecologistes', nom: 'Les Écologistes', sigle: 'LE', embleme: ecologistesMark.src, logo: ecologistesLogo.src },
  horizons: { id: 'horizons', nom: 'Horizons', sigle: 'HOR', embleme: horizonsMark.src, logo: horizonsLogo.src, logoFond: '#27348b' },
  dlf: { id: 'dlf', nom: 'Debout la France', sigle: 'DLF', embleme: dlfMark.src, logo: dlfLogo.src },
  rn: { id: 'rn', nom: 'Rassemblement national', sigle: 'RN', embleme: rnMark.src, logo: rnLogo.src },
  pcf: { id: 'pcf', nom: 'Parti communiste français', sigle: 'PCF', embleme: pcfMark.src, logo: pcfLogo.src },
  lo: { id: 'lo', nom: 'Lutte ouvrière', sigle: 'LO', embleme: loMark.src, logo: loLogo.src },
  npa: { id: 'npa', nom: 'Nouveau Parti anticapitaliste', sigle: 'NPA', embleme: npaMark.src, logo: npaLogo.src },
};

export type CandidatId =
  | 'ines-haddad'
  | 'thomas-lefevre'
  | 'claire-vasseur'
  | 'antoine-delmas'
  | 'helene-marchal'
  | 'julien-morel'
  | 'sophie-castel'
  | 'laurent-pichon'
  | 'mathieu-garnier'
  | 'nathalie-giraud'
  | 'melanie-ferrand'
  | 'yann-le-goff';

export type Candidat = {
  id: CandidatId;
  prenom: string;
  nom: string;
  parti: PartiId;
  age: number;
  fonction: string;
  photo: string;
  /** Initial used on letter avatars (A, B, C… in debate mock-ups). */
  initiale: string;
  /** Cumulated speaking time on VoxPop debates, in seconds. */
  tempsDeParole: number;
  debats: number;
};

export const CANDIDATS: Candidat[] = [
  { id: 'ines-haddad', prenom: 'Inès', nom: 'Haddad', parti: 'ps', age: 41, fonction: 'Conseillère régionale d’Occitanie', photo: inesHaddad.src, initiale: 'A', tempsDeParole: 1452, debats: 3 },
  { id: 'thomas-lefevre', prenom: 'Thomas', nom: 'Lefèvre', parti: 'lr', age: 52, fonction: 'Député européen', photo: thomasLefevre.src, initiale: 'B', tempsDeParole: 1438, debats: 3 },
  { id: 'claire-vasseur', prenom: 'Claire', nom: 'Vasseur', parti: 'lfi', age: 39, fonction: 'Députée', photo: claireVasseur.src, initiale: 'C', tempsDeParole: 1461, debats: 3 },
  { id: 'antoine-delmas', prenom: 'Antoine', nom: 'Delmas', parti: 'reconquete', age: 35, fonction: 'Conseiller régional d’Île-de-France', photo: antoineDelmas.src, initiale: 'D', tempsDeParole: 1420, debats: 3 },
  { id: 'helene-marchal', prenom: 'Hélène', nom: 'Marchal', parti: 'renaissance', age: 54, fonction: 'Députée, ancienne cheffe d’entreprise', photo: heleneMarchal.src, initiale: 'E', tempsDeParole: 1447, debats: 3 },
  { id: 'julien-morel', prenom: 'Julien', nom: 'Morel', parti: 'ecologistes', age: 41, fonction: 'Adjoint au maire de Rennes', photo: julienMorel.src, initiale: 'F', tempsDeParole: 1433, debats: 3 },
  { id: 'sophie-castel', prenom: 'Sophie', nom: 'Castel', parti: 'horizons', age: 59, fonction: 'Présidente d’une communauté de communes', photo: sophieCastel.src, initiale: 'G', tempsDeParole: 1415, debats: 2 },
  { id: 'laurent-pichon', prenom: 'Laurent', nom: 'Pichon', parti: 'dlf', age: 58, fonction: 'Conseiller régional des Hauts-de-France', photo: laurentPichon.src, initiale: 'H', tempsDeParole: 1409, debats: 2 },
  { id: 'mathieu-garnier', prenom: 'Mathieu', nom: 'Garnier', parti: 'rn', age: 40, fonction: 'Député européen', photo: mathieuGarnier.src, initiale: 'I', tempsDeParole: 1455, debats: 3 },
  { id: 'nathalie-giraud', prenom: 'Nathalie', nom: 'Giraud', parti: 'pcf', age: 45, fonction: 'Conseillère départementale du Nord', photo: nathalieGiraud.src, initiale: 'J', tempsDeParole: 1428, debats: 2 },
  { id: 'melanie-ferrand', prenom: 'Mélanie', nom: 'Ferrand', parti: 'lo', age: 46, fonction: 'Professeure de lettres, porte-parole', photo: melanieFerrand.src, initiale: 'K', tempsDeParole: 1412, debats: 2 },
  { id: 'yann-le-goff', prenom: 'Yann', nom: 'Le Goff', parti: 'npa', age: 49, fonction: 'Ouvrier dans l’automobile, syndicaliste', photo: yannLeGoff.src, initiale: 'L', tempsDeParole: 1404, debats: 2 },
];

export const CANDIDATS_PAR_ID = Object.fromEntries(CANDIDATS.map((c) => [c.id, c])) as Record<CandidatId, Candidat>;

export const nomComplet = (c: Candidat) => `${c.prenom} ${c.nom}`;
export const partiDe = (c: Candidat) => PARTIS[c.parti];

const CANDIDATES = new Set<CandidatId>(['ines-haddad', 'claire-vasseur', 'helene-marchal', 'sophie-castel', 'nathalie-giraud', 'melanie-ferrand']);
/** "Candidate" or "Candidat", as written on the party pages. */
export const libelleCandidat = (c: Candidat) => (CANDIDATES.has(c.id) ? 'Candidate' : 'Candidat');
