// People running for president in 2027 for one of the parties shown on the site, and these parties.
// Same photo, same format, same place for everyone: the order is shuffled on every visit.
// Ages and roles as of 25 December 2026. Photo credits are in credits.ts.

import nathalieArthaud from '../assets/candidats/nathalie-arthaud.webp';
import gabrielAttal from '../assets/candidats/gabriel-attal.webp';
import nicolasDupontAignan from '../assets/candidats/nicolas-dupont-aignan.webp';
import raphaelGlucksmann from '../assets/candidats/raphael-glucksmann.webp';
import marineLePen from '../assets/candidats/marine-le-pen.webp';
import jeanLucMelenchon from '../assets/candidats/jean-luc-melenchon.webp';
import edouardPhilippe from '../assets/candidats/edouard-philippe.webp';
import brunoRetailleau from '../assets/candidats/bruno-retailleau.webp';
import fabienRoussel from '../assets/candidats/fabien-roussel.webp';
import ericZemmour from '../assets/candidats/eric-zemmour.webp';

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
import ppMark from '../assets/partis/pp-mark.webp';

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
import ppLogo from '../assets/partis/pp.webp';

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
  | 'npa'
  | 'pp';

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
  pp: { id: 'pp', nom: 'Place publique', sigle: 'PP', embleme: ppMark.src, logo: ppLogo.src },
};

export type CandidatId =
  | 'nathalie-arthaud'
  | 'gabriel-attal'
  | 'nicolas-dupont-aignan'
  | 'raphael-glucksmann'
  | 'marine-le-pen'
  | 'jean-luc-melenchon'
  | 'edouard-philippe'
  | 'bruno-retailleau'
  | 'fabien-roussel'
  | 'eric-zemmour';

export type Candidat = {
  id: CandidatId;
  prenom: string;
  nom: string;
  parti: PartiId;
  age: number;
  fonction: string;
  photo: string;
};

export const CANDIDATS: Candidat[] = [
  { id: 'nathalie-arthaud', prenom: 'Nathalie', nom: 'Arthaud', parti: 'lo', age: 56, fonction: 'Porte-parole de Lutte ouvrière', photo: nathalieArthaud.src },
  { id: 'gabriel-attal', prenom: 'Gabriel', nom: 'Attal', parti: 'renaissance', age: 37, fonction: 'Secrétaire général de Renaissance, ancien Premier ministre', photo: gabrielAttal.src },
  { id: 'nicolas-dupont-aignan', prenom: 'Nicolas', nom: 'Dupont-Aignan', parti: 'dlf', age: 65, fonction: 'Président de Debout la France', photo: nicolasDupontAignan.src },
  { id: 'raphael-glucksmann', prenom: 'Raphaël', nom: 'Glucksmann', parti: 'pp', age: 47, fonction: 'Député européen, candidat du PS et de Place publique', photo: raphaelGlucksmann.src },
  { id: 'marine-le-pen', prenom: 'Marine', nom: 'Le Pen', parti: 'rn', age: 58, fonction: 'Présidente du groupe RN à l’Assemblée nationale', photo: marineLePen.src },
  { id: 'jean-luc-melenchon', prenom: 'Jean-Luc', nom: 'Mélenchon', parti: 'lfi', age: 75, fonction: 'Fondateur de La France insoumise', photo: jeanLucMelenchon.src },
  { id: 'edouard-philippe', prenom: 'Édouard', nom: 'Philippe', parti: 'horizons', age: 56, fonction: 'Maire du Havre, ancien Premier ministre', photo: edouardPhilippe.src },
  { id: 'bruno-retailleau', prenom: 'Bruno', nom: 'Retailleau', parti: 'lr', age: 66, fonction: 'Président des Républicains, ancien ministre de l’Intérieur', photo: brunoRetailleau.src },
  { id: 'fabien-roussel', prenom: 'Fabien', nom: 'Roussel', parti: 'pcf', age: 57, fonction: 'Secrétaire national du PCF, maire de Saint-Amand-les-Eaux', photo: fabienRoussel.src },
  { id: 'eric-zemmour', prenom: 'Éric', nom: 'Zemmour', parti: 'reconquete', age: 68, fonction: 'Président de Reconquête', photo: ericZemmour.src },
];

export const CANDIDATS_PAR_ID = Object.fromEntries(CANDIDATS.map((c) => [c.id, c])) as Record<CandidatId, Candidat>;

/** "42 ans, députée": the job follows a comma, so it loses its capital letter. */
export const ageEtFonction = (c: Candidat) => `${c.age} ans, ${c.fonction[0].toLowerCase()}${c.fonction.slice(1)}`;
export const nomComplet = (c: Candidat) => `${c.prenom} ${c.nom}`;
export const partiDe = (c: Candidat) => PARTIS[c.parti];

const CANDIDATES = new Set<CandidatId>(['nathalie-arthaud', 'marine-le-pen']);
/** "Candidate" or "Candidat", as written on the party pages. */
export const libelleCandidat = (c: Candidat) => (CANDIDATES.has(c.id) ? 'Candidate' : 'Candidat');
