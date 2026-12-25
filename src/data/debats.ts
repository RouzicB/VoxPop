// Debates: the live show, the calendar and chaptered replays.
import type { CandidatId } from './candidats';
import imgEmploi from '../assets/img/debat-emploi.webp';
import imgLogementDebat from '../assets/img/debat-logement.webp';
import imgLoyers from '../assets/img/chapitre-loyers.webp';
import imgApl from '../assets/img/chapitre-apl.webp';
import imgSocial from '../assets/img/chapitre-logement-social.webp';
import imgQuestions from '../assets/img/chapitre-questions.webp';

export type Intervenant = { candidat: CandidatId; minutes: number };

export type Question = {
  id: string;
  pseudo: string;
  il: string; // "il y a 2 min"
  texte: string;
  soutiens: number;
  posee?: boolean;
};

export const DIRECT = {
  id: 'emploi-des-jeunes',
  titre: 'Emploi des jeunes',
  image: imgEmploi.src,
  depuis: '20 h',
  minutes: 42,
  horloge: '42:10',
  spectateurs: 2340,
  inscrits: 1240,
  absents: 2,
  invites: '5 candidat·es, 2 jeunes tirés au sort, 1 journaliste et 1 experte',
  inviteCourt: '5 candidats invités · 2 jeunes citoyens tirés au sort',
  refus: ['laurent-pichon', 'melanie-ferrand'] as CandidatId[],
  sousTitre: '… rémunérer les stages dès le premier mois.',
  intervenants: [
    { candidat: 'ines-haddad', minutes: 6 },
    { candidat: 'thomas-lefevre', minutes: 5 },
    { candidat: 'claire-vasseur', minutes: 6 },
    { candidat: 'antoine-delmas', minutes: 4 },
    { candidat: 'helene-marchal', minutes: 5 },
  ] as Intervenant[],
  parle: 'claire-vasseur' as CandidatId,
  verif: {
    heure: '41:52',
    verdict: 'imprecis' as const,
    citation: '« Le chômage des jeunes a doublé en 5 ans »',
    auteur: 'thomas-lefevre' as CandidatId,
    note: 'Les chiffres officiels varient selon la période choisie.',
    fiche: 'chomage-jeunes',
  },
  comparaison: { theme: 'emploi', sujet: 'remuneration-des-stages' },
  questions: [
    { id: 'q1', pseudo: 'Léa_22', il: 'il y a 2 min', texte: 'Quelles aides pour un premier logement quand on est en alternance ?', soutiens: 12 },
    { id: 'q2', pseudo: 'Anonyme', il: 'il y a 3 min', texte: 'Les stages de moins de 2 mois seront-ils payés ?', soutiens: 31, posee: true },
    { id: 'q3', pseudo: 'Tom.R', il: 'il y a 4 min', texte: 'Comment vous comptez financer ça ?', soutiens: 4 },
    { id: 'q4', pseudo: 'Sami', il: 'il y a 6 min', texte: 'Quelle place pour l’apprentissage dans le public ?', soutiens: 9 },
  ] as Question[],
};

export type DebatAVenir = {
  id: string;
  jour: string; // JEU / NOV
  num: string;
  titre: string;
  detail: string;
  date: string;
};

export const AGENDA: DebatAVenir[] = [
  { id: 'climat-transports', jour: 'Jeu', num: '30', titre: 'Climat et transports', detail: '20 h · 6 candidats invités', date: 'jeudi 30 octobre à 20 h' },
  { id: 'sante-mentale', jour: 'Nov', num: '6', titre: 'Santé mentale des jeunes', detail: '20 h · invitations en cours', date: 'jeudi 6 novembre à 20 h' },
  { id: 'europe-mobilite', jour: 'Nov', num: '13', titre: 'Europe et mobilité', detail: '20 h · invitations en cours', date: 'jeudi 13 novembre à 20 h' },
];

/** Next debate shown on the home page (before the live one starts). */
export const PROCHAIN = {
  id: 'emploi-des-jeunes',
  jour: 'Jeu',
  num: '23',
  heure: '20 h',
  titre: 'Emploi des jeunes',
  detail: '5 candidats invités · 2 jeunes citoyens',
  invites: ['ines-haddad', 'thomas-lefevre', 'claire-vasseur', 'antoine-delmas', 'helene-marchal'] as CandidatId[],
};

export type Chapitre = { t: string; titre: string; image: string; secondes: number };

export type Replay = {
  id: string;
  titre: string;
  date: string;
  duree: string;
  image: string;
  dureeSecondes: number;
  sousTitre: string;
  chapitres: Chapitre[];
  verifs: { fiche: string; heure: string }[];
  comparaison: { theme: string; label: string };
  intervenants: Intervenant[];
};

export const REPLAYS: Replay[] = [
  {
    id: 'logement-etudiant',
    titre: 'Logement étudiant',
    date: '14 octobre',
    duree: '1 h 10',
    image: imgLogementDebat.src,
    dureeSecondes: 4200,
    sousTitre: '… le plafond s’appliquerait à la chambre, pas seulement au logement.',
    chapitres: [
      { t: '00:00', secondes: 0, titre: 'Introduction et règles', image: imgLogementDebat.src },
      { t: '08:40', secondes: 520, titre: 'Loyers et encadrement', image: imgLoyers.src },
      { t: '24:15', secondes: 1455, titre: 'APL et aides', image: imgApl.src },
      { t: '41:30', secondes: 2490, titre: 'Logement social', image: imgSocial.src },
      { t: '58:00', secondes: 3480, titre: 'Questions du public', image: imgQuestions.src },
    ],
    verifs: [
      { fiche: 'vote-blanc', heure: '31:02' },
      { fiche: 'loyers-paris', heure: '12:30' },
    ],
    comparaison: { theme: 'logement', label: 'Logement' },
    intervenants: [
      { candidat: 'julien-morel', minutes: 11 },
      { candidat: 'sophie-castel', minutes: 11 },
      { candidat: 'nathalie-giraud', minutes: 10 },
      { candidat: 'mathieu-garnier', minutes: 11 },
      { candidat: 'yann-le-goff', minutes: 10 },
    ],
  },
  {
    id: 'etudes-et-bourses',
    titre: 'Études et bourses',
    date: '7 octobre',
    duree: '1 h 05',
    image: imgQuestions.src,
    dureeSecondes: 3900,
    sousTitre: '… une bourse versée douze mois sur douze.',
    chapitres: [
      { t: '00:00', secondes: 0, titre: 'Introduction et règles', image: imgQuestions.src },
      { t: '07:20', secondes: 440, titre: 'Montant des bourses', image: imgApl.src },
      { t: '22:45', secondes: 1365, titre: 'Parcoursup', image: imgLoyers.src },
      { t: '39:10', secondes: 2350, titre: 'Vie étudiante', image: imgSocial.src },
      { t: '55:00', secondes: 3300, titre: 'Questions du public', image: imgQuestions.src },
    ],
    verifs: [{ fiche: 'moins-de-25-ans', heure: '18:40' }],
    comparaison: { theme: 'etudes', label: 'Études et bourses' },
    intervenants: [
      { candidat: 'ines-haddad', minutes: 10 },
      { candidat: 'helene-marchal', minutes: 10 },
      { candidat: 'laurent-pichon', minutes: 9 },
      { candidat: 'melanie-ferrand', minutes: 10 },
      { candidat: 'antoine-delmas', minutes: 10 },
    ],
  },
];

export const replay = (id: string) => REPLAYS.find((r) => r.id === id);

/** Fairness counter (Arcom readings), shown on the method page. All 12 candidates were invited
 * to the 4 debates; the method page shows them in a random order. */
export type LigneEquite = { candidat: CandidatId; minutes: number; invitations: number; presences: number };
export const EQUITE = {
  debats: 4,
  source: 'Source : relevés de l’Arcom, du 1er au 12 décembre 2026.',
  temps: [
    { candidat: 'ines-haddad', minutes: 42, invitations: 4, presences: 4 },
    { candidat: 'thomas-lefevre', minutes: 40, invitations: 4, presences: 4 },
    { candidat: 'claire-vasseur', minutes: 41, invitations: 4, presences: 4 },
    { candidat: 'antoine-delmas', minutes: 38, invitations: 4, presences: 4 },
    { candidat: 'helene-marchal', minutes: 39, invitations: 4, presences: 4 },
    { candidat: 'julien-morel', minutes: 41, invitations: 4, presences: 4 },
    { candidat: 'sophie-castel', minutes: 40, invitations: 4, presences: 4 },
    { candidat: 'laurent-pichon', minutes: 31, invitations: 4, presences: 3 },
    { candidat: 'mathieu-garnier', minutes: 41, invitations: 4, presences: 4 },
    { candidat: 'nathalie-giraud', minutes: 39, invitations: 4, presences: 4 },
    { candidat: 'melanie-ferrand', minutes: 30, invitations: 4, presences: 3 },
    { candidat: 'yann-le-goff', minutes: 40, invitations: 4, presences: 4 },
  ] as LigneEquite[],
};
