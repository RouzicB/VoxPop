// Debates: the live show, the calendar and chaptered replays.
// They are samples that show how the site works. Speakers are letters: nobody is given words, a refusal
// or a speaking time that never existed.
import type { Chapitre } from './chapitres';
import imgEmploi from '../assets/img/debat-emploi.webp';
import imgLogementDebat from '../assets/img/debat-logement.webp';
import imgLoyers from '../assets/img/chapitre-loyers.webp';
import imgApl from '../assets/img/chapitre-apl.webp';
import imgSocial from '../assets/img/chapitre-logement-social.webp';
import imgQuestions from '../assets/img/chapitre-questions.webp';

export const NOTE_EXEMPLE = 'Débat d’exemple, pour montrer comment VoxPop fonctionnera. Aucun vrai candidat n’y participe.';

/** Days are written "2027-01-14". Names spelled out here: same text on the server and in every browser. */
export const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
export const jourMois = (jour: string) => `${Number(jour.slice(8))} ${MOIS[Number(jour.slice(5, 7)) - 1].toLowerCase()}`;
export const dateLongue = (jour: string) => `${JOURS[new Date(jour).getUTCDay()]} ${jourMois(jour)}`;

export type Intervenant = { lettre: string; minutes: number };
export const nomInvite = (lettre: string) => `Invité·e ${lettre}`;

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
  jour: '2027-01-07',
  depuis: '20 h',
  minutes: 42,
  horloge: '42:10',
  spectateurs: 2340,
  inscrits: 1240,
  resume: 'Stages, alternance, premier emploi : pose ta question et suis les temps de parole.',
  invites: '5\u00a0invité·es, 2\u00a0jeunes tirés au sort, 1\u00a0journaliste et 1\u00a0experte',
  sousTitre: '… rémunérer les stages dès le premier mois.',
  intervenants: [
    { lettre: 'A', minutes: 6 },
    { lettre: 'B', minutes: 5 },
    { lettre: 'C', minutes: 6 },
    { lettre: 'D', minutes: 4 },
    { lettre: 'E', minutes: 5 },
  ] as Intervenant[],
  parle: 'C',
  verif: {
    heure: '41:52',
    verdict: 'imprecis' as const,
    citation: '« Le chômage des jeunes a doublé en 5 ans »',
    auteur: 'B',
    note: 'Les chiffres officiels varient selon la période choisie.',
    fiche: 'chomage-jeunes',
  },
  comparaison: { theme: 'emploi', sujet: 'jeunes-et-premier-emploi' },
  questions: [
    { id: 'q1', pseudo: 'Léa_22', il: 'il y a 2 min', texte: 'Quelles aides pour un premier logement quand on est en alternance ?', soutiens: 12 },
    { id: 'q2', pseudo: 'Anonyme', il: 'il y a 3 min', texte: 'Les stages de moins de 2 mois seront-ils payés ?', soutiens: 31, posee: true },
    { id: 'q3', pseudo: 'Tom.R', il: 'il y a 4 min', texte: 'Comment vous comptez financer ça ?', soutiens: 4 },
    { id: 'q4', pseudo: 'Sami', il: 'il y a 6 min', texte: 'Quelle place pour l’apprentissage dans le public ?', soutiens: 9 },
  ] as Question[],
};

export type DebatAVenir = { id: string; jour: string; heure: string; titre: string; invites: string };

export const AGENDA: DebatAVenir[] = [
  { id: 'climat-transports', jour: '2027-01-14', heure: '20\u00a0h', titre: 'Climat et transports', invites: '6 invité·es' },
  { id: 'sante-des-jeunes', jour: '2027-01-21', heure: '20\u00a0h', titre: 'Santé mentale des jeunes', invites: 'Invitations en cours' },
  { id: 'europe-mobilite', jour: '2027-01-28', heure: '20\u00a0h', titre: 'Europe et mobilité', invites: 'Invitations en cours' },
];

/** Next debate shown on the home page (before the live one starts). */
export const PROCHAIN = {
  id: 'emploi-des-jeunes',
  jour: 'Jeu',
  num: '7',
  heure: '20 h',
  titre: 'Emploi des jeunes',
  detail: '5 invité·es et 2 jeunes citoyens',
  invites: ['A', 'B', 'C', 'D', 'E'],
};

export type Replay = {
  id: string;
  titre: string;
  resume: string;
  jour: string;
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
    resume: 'Loyers, aides au logement et logement social.',
    jour: '2026-12-17',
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
      { lettre: 'A', minutes: 11 },
      { lettre: 'B', minutes: 11 },
      { lettre: 'C', minutes: 10 },
      { lettre: 'D', minutes: 11 },
      { lettre: 'E', minutes: 10 },
    ],
  },
  {
    id: 'etudes-et-bourses',
    titre: 'Études et bourses',
    resume: 'Montant des bourses, Parcoursup et vie étudiante.',
    jour: '2026-12-10',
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
    comparaison: { theme: 'etudes', label: 'École et études' },
    intervenants: [
      { lettre: 'A', minutes: 10 },
      { lettre: 'B', minutes: 10 },
      { lettre: 'C', minutes: 9 },
      { lettre: 'D', minutes: 10 },
      { lettre: 'E', minutes: 10 },
    ],
  },
];

export const replay = (id: string) => REPLAYS.find((r) => r.id === id);

/** Official speaking time rules, shown on the method page. No dates: the Arcom calendar was written for a first round
 * on 18 April 2027, before the vote was moved to 11 April. */
export const REGLES_PAROLE = [
  { periode: 'À partir de janvier 2027', nom: 'Équité', texte: 'Le temps de parole de chaque candidat dépend de son poids : résultats aux dernières élections, élus, sondages et campagne.' },
  { periode: 'Une fois la liste officielle publiée', nom: 'Équité renforcée', texte: 'Mêmes critères, mais aussi à des heures d’écoute comparables.' },
  { periode: 'Pendant la campagne officielle', nom: 'Égalité', texte: 'Tous les candidats ont exactement le même temps, aux mêmes heures.' },
];
export const SOURCE_PAROLE = {
  texte: 'Arcom, règles pour l’élection présidentielle de 2027',
  url: 'https://www.arcom.fr/sites/default/files/2026-11/Arcom-Dossier-de-presse-Presidentielle-2027-regles-et-preconisations-de-Arcom_2.pdf',
};
