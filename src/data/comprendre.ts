// "Comprendre": subjects, 90-second explainer videos ("décryptages") and shorts.
// Subjects explain the rules, never the candidates' positions. Every video cites its sources.
import { GLOSSAIRE } from './glossaire';
import type { IconName } from '../components/icons/iconData';
import durees from './videos/durees.json';
import imgSecondTour from '../assets/img/second-tour.webp';
import imgDepute from '../assets/img/depute-senateur.webp';
import imgVoteBlanc from '../assets/img/vote-blanc.webp';
import imgProcuration from '../assets/img/procuration.webp';
import imgQuiPeutVoter from '../assets/img/qui-peut-voter.webp';
import imgSenat from '../assets/img/senat.webp';
import imgResultats from '../assets/img/resultats.webp'; // picture taken from the video itself
import imgClimat from '../assets/img/climat.webp';
import imgBourses from '../assets/img/bourses.webp';
import imgLogement from '../assets/img/logement.webp';
import imgMairie from '../assets/img/mairie.webp';
import imgProcEnLigne from '../assets/img/procuration-en-ligne.webp';

export type Video = {
  id: string;
  titre: string;
  duree: number; // seconds, read from the video files
  /** Small uppercase tag shown on mobile cards (LES BASES, INSTITUTIONS…). */
  tag: string;
  image?: string;
  resume: string;
  points: [string, string, string];
  sources: string;
  misAJour: string;
};

export type SujetComprendre = {
  id: string;
  titre: string;
  icone: IconName;
  compteur: string;
  description?: string;
  /** Video ids in advised order, with the filter group of each one. */
  videos?: { id: string; groupe: string }[];
  groupes?: string[];
  mots?: string[]; // glossary slugs
  sources?: string;
  /** Route for subjects that are not video lists. */
  lien?: string;
};

const DUREES: Record<'decryptages' | 'shorts', Record<string, number>> = durees;

function v(
  id: string, titre: string, tag: string, image: string | undefined,
  resume: string, points: [string, string, string], sources: string,
): Video {
  return {
    id, titre, duree: DUREES.decryptages[id], tag, image, resume, points, sources,
    misAJour: '12 oct.',
  };
}

export const VIDEOS: Video[] = [
  v('bases-du-scrutin', 'Les bases du scrutin en une minute', 'Les bases', imgQuiPeutVoter.src,
    'L’élection présidentielle désigne le ou la président·e pour cinq ans, au suffrage universel direct.',
    ['On vote pour une personne, pas pour une liste', 'Deux tours au maximum, à deux semaines d’écart', 'Tous les électeurs inscrits peuvent voter'],
    'Conseil constitutionnel, service-public.fr'),
  v('qui-peut-se-presenter', 'Qui peut se présenter\u00a0?', 'Les bases', imgDepute.src,
    'Pour être candidat·e, il faut remplir quatre conditions, vérifiées par le Conseil constitutionnel.',
    ['Être de nationalité française et avoir au moins 18 ans', 'Réunir 500 parrainages d’élus dans 30 départements', 'Déposer une déclaration de patrimoine'],
    'Conseil constitutionnel, Code électoral'),
  v('second-tour', 'Le second tour, comment ça marche\u00a0?', 'Les bases', imgSecondTour.src,
    'Si aucun candidat n’obtient plus de 50\u00a0% des voix exprimées au premier tour, les deux premiers s’affrontent deux semaines plus tard.',
    ['Plus de 50\u00a0% des voix exprimées pour gagner', 'Seuls les deux premiers restent', 'Le vote blanc n’entre pas dans les exprimés'],
    'Conseil constitutionnel, service-public.fr'),
  v('vote-blanc', 'Le vote blanc, ça compte\u00a0?', 'Le jour du vote', imgVoteBlanc.src,
    'Les bulletins blancs sont comptés à part depuis 2014, mais ils ne servent pas à désigner le gagnant.',
    ['Un bulletin blanc est compté, mais pas dans les exprimés', 'Il ne peut pas annuler une élection', 'Le bulletin nul est encore autre chose'],
    'Code électoral, service-public.fr'),
  v('procuration', 'Procuration\u00a0: mode d’emploi', 'Le jour du vote', imgProcuration.src,
    'Tu ne peux pas aller voter\u00a0? Tu peux confier ton vote à une personne de confiance.',
    ['Fais ta demande sur maprocuration.gouv.fr', 'Valide-la au commissariat ou à la gendarmerie', 'La personne vote à ta place, dans ton bureau'],
    'service-public.fr, maprocuration.gouv.fr'),
  v('conseil-constitutionnel', 'Le rôle du Conseil constitutionnel', 'Après l’élection', imgSenat.src,
    'Le Conseil constitutionnel veille au bon déroulement de l’élection, du dépôt des candidatures aux résultats.',
    ['Il vérifie les parrainages et publie la liste des candidats', 'Il examine les réclamations', 'Il proclame les résultats officiels'],
    'Conseil constitutionnel'),
  v('lire-les-resultats', 'Comment lire les résultats\u00a0?', 'Le jour du vote', imgResultats.src,
    'Inscrits, votants, exprimés\u00a0: les résultats se lisent en trois chiffres.',
    ['Les pourcentages se calculent sur les exprimés', 'L’abstention se calcule sur les inscrits', 'Les blancs et nuls sont publiés à part'],
    'ministère de l’Intérieur, Conseil constitutionnel'),
  v('apres-election', 'Et après l’élection\u00a0?', 'Après l’élection', imgMairie.src,
    'Une fois élu·e, le ou la président·e prend ses fonctions, nomme un Premier ministre, puis viennent les législatives.',
    ['La passation de pouvoir a lieu dans les dix jours', 'Le Premier ministre forme le gouvernement', 'Les législatives donnent une majorité à l’Assemblée'],
    'vie-publique.fr, Constitution'),
  v('qui-fait-quoi', 'Député, sénateur, ministre\u00a0: qui fait quoi\u00a0?', 'Institutions', imgDepute.src,
    'Le Parlement vote les lois, le gouvernement les applique\u00a0: chacun son rôle.',
    ['Les député·es et sénateur·rices votent les lois', 'Les ministres dirigent chacun un domaine', 'Le Premier ministre coordonne le gouvernement'],
    'vie-publique.fr, assemblee-nationale.fr, senat.fr'),
  v('naissance-loi', 'Comment naît une loi\u00a0?', 'Institutions', imgSenat.src,
    'Une loi fait des allers-retours entre l’Assemblée nationale et le Sénat avant d’être adoptée.',
    ['Un projet vient du gouvernement, une proposition des parlementaires', 'Les deux chambres doivent voter le même texte', 'Le Président promulgue la loi'],
    'vie-publique.fr'),
  v('role-senat', 'Le rôle du Sénat', 'Institutions', imgSenat.src,
    'Le Sénat vote les lois avec l’Assemblée et représente les collectivités locales.',
    ['348 sénateur·rices élu·es pour six ans', 'Élu·es par des grands électeurs', 'L’Assemblée a le dernier mot en cas de désaccord'],
    'senat.fr'),
  v('president-premier-ministre', 'Le Président et le Premier ministre', 'Institutions', imgMairie.src,
    'Le ou la président·e fixe les grandes orientations, le Premier ministre dirige l’action du gouvernement.',
    ['Le Président nomme le Premier ministre', 'Le gouvernement répond devant l’Assemblée', 'Le Président peut dissoudre l’Assemblée'],
    'Constitution, vie-publique.fr'),
  v('cohabitation', 'La cohabitation, c’est quoi\u00a0?', 'Institutions', imgDepute.src,
    'Quand la majorité de l’Assemblée s’oppose au Président, le Premier ministre vient de cette majorité.',
    ['Trois cohabitations depuis 1958', 'Le Premier ministre gouverne avec sa majorité', 'Le Président garde ses pouvoirs propres'],
    'vie-publique.fr'),
  v('union-europeenne', 'L’Union européenne et la France', 'Institutions', imgClimat.src,
    'Une partie des règles qui s’appliquent en France est décidée au niveau européen.',
    ['Le Parlement européen est élu tous les cinq ans', 'Les États décident ensemble au Conseil', 'La Commission propose les textes'],
    'europa.eu, vie-publique.fr'),
  v('inscription-listes', 'S’inscrire sur les listes électorales', 'Voter en pratique', imgQuiPeutVoter.src,
    'Pour voter, il faut être inscrit·e sur les listes électorales de ta commune.',
    ['Inscription automatique à 18 ans après le recensement', 'Sinon, en ligne sur service-public.fr', 'Jusqu’au sixième vendredi avant le scrutin'],
    'service-public.fr'),
  v('jour-du-vote', 'Le jour du vote, étape par étape', 'Voter en pratique', imgMairie.src,
    'Pièce d’identité, bulletins, isoloir, urne\u00a0: voici comment se passe le vote.',
    ['Présente une pièce d’identité', 'Passe obligatoirement par l’isoloir', 'Signe la liste d’émargement'],
    'service-public.fr'),
  v('voter-etudiant', 'Voter quand on étudie loin de chez soi', 'Voter en pratique', imgProcEnLigne.src,
    'Tu peux t’inscrire dans ta ville d’études ou voter par procuration.',
    ['Inscription possible là où tu vis', 'Procuration à une personne de confiance', 'Vérifie ton bureau de vote avant le jour J'],
    'service-public.fr'),
  v('lire-programme', 'Lire un programme en 5 minutes', 'Lire un programme', imgBourses.src,
    'Un programme se lit comme un plan\u00a0: objectifs, mesures, financement.',
    ['Repère les mesures concrètes', 'Cherche comment elles sont financées', 'Compare sur un même sujet'],
    'programmes officiels des candidats'),
  v('chiffre-ou-pas', 'Chiffré ou pas chiffré\u00a0?', 'Lire un programme', imgLogement.src,
    'Une mesure chiffrée indique son coût et la façon de la payer.',
    ['Le coût est souvent estimé par le candidat', 'Des organismes publics publient leurs propres estimations', '«\u00a0Non chiffré\u00a0» ne veut pas dire «\u00a0faux\u00a0»'],
    'Cour des comptes, vie-publique.fr'),
  v('promesse-mesure', 'Promesse, proposition, mesure\u00a0: quelle différence\u00a0?', 'Lire un programme', imgDepute.src,
    'Les mots d’un programme n’engagent pas tous de la même façon.',
    ['Une proposition est une idée détaillée', 'Une mesure se traduit par un texte', 'Une loi doit être votée par le Parlement'],
    'vie-publique.fr'),
  v('comparer-sans-piege', 'Comparer sans se faire piéger', 'Lire un programme', imgClimat.src,
    'Pour comparer deux propositions, il faut regarder la même chose au même endroit.',
    ['Compare sujet par sujet', 'Méfie-toi des chiffres sans source', 'Regarde qui paie et quand'],
    'méthode VoxPop'),
  v('fausse-info', 'Repérer une fausse info', 'S’informer', imgVoteBlanc.src,
    'Une info choquante, sans source et très partagée mérite une vérification.',
    ['Cherche la source d’origine', 'Vérifie la date', 'Croise avec deux sources fiables'],
    'CLEMI, méthode VoxPop'),
  v('verifier-image', 'Vérifier une image', 'S’informer', imgQuiPeutVoter.src,
    'Une photo peut être vraie mais sortie de son contexte.',
    ['Fais une recherche d’image inversée', 'Regarde la date de première publication', 'Méfie-toi des recadrages'],
    'CLEMI'),
  v('sondages', 'Les sondages, comment ça marche\u00a0?', 'S’informer', imgLogement.src,
    'Un sondage interroge un échantillon pour estimer l’opinion à un moment donné.',
    ['Un sondage a une marge d’erreur', 'Il donne une photographie, pas une prédiction', 'La Commission des sondages contrôle leur publication'],
    'Commission des sondages'),
  v('financement-medias', 'Qui finance les médias\u00a0?', 'S’informer', imgDepute.src,
    'Savoir qui finance un média aide à comprendre d’où il parle.',
    ['Publicité, abonnements, aides publiques', 'Certains médias appartiennent à des groupes privés', 'Le service public est financé par l’État'],
    'Arcom, vie-publique.fr'),
  v('pourquoi-sources', 'Pourquoi VoxPop cite ses sources', 'S’informer', imgBourses.src,
    'Chaque contenu VoxPop renvoie vers les documents officiels qui l’appuient.',
    ['Une source en un geste, à la fin de chaque contenu', 'Deux sources officielles minimum pour une vérification', 'Une erreur\u00a0? Tu peux la signaler'],
    'méthode VoxPop'),
];

export const VIDEOS_PAR_ID = Object.fromEntries(VIDEOS.map((x) => [x.id, x])) as Record<string, Video>;

export const SUJETS_COMPRENDRE: SujetComprendre[] = [
  {
    id: 'election-presidentielle', titre: 'L’élection présidentielle', icone: 'landmark', compteur: '8 vidéos',
    description: 'Comment on vote, qui peut se présenter, ce qui se passe après. À regarder dans l’ordre ou comme tu veux.',
    groupes: ['Les bases', 'Le jour du vote', 'Après l’élection'],
    videos: [
      { id: 'bases-du-scrutin', groupe: 'Les bases' },
      { id: 'qui-peut-se-presenter', groupe: 'Les bases' },
      { id: 'second-tour', groupe: 'Les bases' },
      { id: 'vote-blanc', groupe: 'Le jour du vote' },
      { id: 'procuration', groupe: 'Le jour du vote' },
      { id: 'conseil-constitutionnel', groupe: 'Après l’élection' },
      { id: 'lire-les-resultats', groupe: 'Le jour du vote' },
      { id: 'apres-election', groupe: 'Après l’élection' },
    ],
    mots: ['exprimes', 'parrainage', 'procuration', 'election-presidentielle', 'vote-blanc'],
    sources: 'Conseil constitutionnel, service-public.fr, vie-publique.fr',
  },
  {
    id: 'institutions', titre: 'Les institutions', icone: 'library', compteur: '6 vidéos',
    description: 'Qui vote les lois, qui les applique, qui contrôle\u00a0: les institutions de la Ve République en six vidéos.',
    groupes: ['Le Parlement', 'Le gouvernement', 'L’Europe'],
    videos: [
      { id: 'qui-fait-quoi', groupe: 'Le Parlement' },
      { id: 'naissance-loi', groupe: 'Le Parlement' },
      { id: 'role-senat', groupe: 'Le Parlement' },
      { id: 'president-premier-ministre', groupe: 'Le gouvernement' },
      { id: 'cohabitation', groupe: 'Le gouvernement' },
      { id: 'union-europeenne', groupe: 'L’Europe' },
    ],
    mots: ['assemblee-nationale', 'senat', 'premier-ministre', 'cohabitation', 'loi'],
    sources: 'vie-publique.fr, assemblee-nationale.fr, senat.fr',
  },
  { id: 'senat', titre: 'Lois votées au Sénat', icone: 'scale', compteur: '6 textes votés', lien: '/comprendre/senat' },
  { id: 'partis', titre: 'Les partis politiques', icone: 'flag', compteur: '12 partis présentés', lien: '/comprendre/partis' },
  {
    id: 'voter-en-pratique', titre: 'Voter en pratique', icone: 'vote', compteur: '5 vidéos',
    description: 'S’inscrire, trouver son bureau, voter par procuration\u00a0: tout ce qu’il faut pour voter le jour J.',
    groupes: ['Avant le vote', 'Le jour du vote'],
    videos: [
      { id: 'inscription-listes', groupe: 'Avant le vote' },
      { id: 'voter-etudiant', groupe: 'Avant le vote' },
      { id: 'procuration', groupe: 'Avant le vote' },
      { id: 'jour-du-vote', groupe: 'Le jour du vote' },
      { id: 'vote-blanc', groupe: 'Le jour du vote' },
    ],
    mots: ['liste-electorale', 'bureau-de-vote', 'isoloir', 'procuration', 'vote-blanc'],
    sources: 'service-public.fr, maprocuration.gouv.fr',
  },
  {
    id: 'lire-un-programme', titre: 'Lire un programme', icone: 'scroll-text', compteur: '4 vidéos',
    description: 'Repérer une mesure concrète, savoir si elle est chiffrée, comparer sans se faire piéger.',
    groupes: ['Les bases', 'Comparer'],
    videos: [
      { id: 'lire-programme', groupe: 'Les bases' },
      { id: 'promesse-mesure', groupe: 'Les bases' },
      { id: 'chiffre-ou-pas', groupe: 'Comparer' },
      { id: 'comparer-sans-piege', groupe: 'Comparer' },
    ],
    mots: ['mandat', 'loi', 'decret'],
    sources: 'vie-publique.fr, Cour des comptes',
  },
  {
    id: 's-informer', titre: 'S’informer et vérifier', icone: 'scan-search', compteur: '5 vidéos',
    description: 'Repérer une fausse info, vérifier une image, lire un sondage\u00a0: les bons réflexes en cinq vidéos.',
    groupes: ['Vérifier', 'Comprendre les médias'],
    videos: [
      { id: 'fausse-info', groupe: 'Vérifier' },
      { id: 'verifier-image', groupe: 'Vérifier' },
      { id: 'pourquoi-sources', groupe: 'Vérifier' },
      { id: 'sondages', groupe: 'Comprendre les médias' },
      { id: 'financement-medias', groupe: 'Comprendre les médias' },
    ],
    mots: ['scrutin', 'abstention'],
    sources: 'CLEMI, Arcom, Commission des sondages',
  },
  { id: 'vocabulaire', titre: 'Le vocabulaire politique', icone: 'book-open', compteur: `${GLOSSAIRE.length} mots expliqués`, lien: '/glossaire' },
];

/** Videos on one side, everything else on the other: menus never mix the two. */
export const SUJETS_VIDEO = SUJETS_COMPRENDRE.filter((s) => s.videos);
export const SUJETS_LECTURE = SUJETS_COMPRENDRE.filter((s) => !s.videos);

export const sujetComprendre = (id: string) => SUJETS_COMPRENDRE.find((x) => x.id === id);

/** First subject that lists a video: used for the "À suivre" list and breadcrumbs. */
export function sujetDeVideo(videoId: string) {
  return SUJETS_COMPRENDRE.find((x) => x.videos?.some((y) => y.id === videoId));
}

/** Home page "Décryptages" row. */
export const DECRYPTAGES_ACCUEIL = ['second-tour', 'qui-fait-quoi', 'vote-blanc', 'procuration'];

export type Short = {
  id: string;
  titre: string;
  duree: number;
  tag: string;
  image: string;
  description: string;
  decryptage?: string;
  sources: string;
  sujet?: string;
};

const FICHES_SHORTS: Omit<Short, 'duree'>[] = [
  { id: 'vote-blanc', titre: 'Le vote blanc, ça compte\u00a0?', tag: 'Élections', image: imgVoteBlanc.src, sujet: 'election-presidentielle',
    description: 'Les bulletins blancs sont comptés, mais ils ne servent pas à désigner le gagnant. On t’explique en moins d’une minute.',
    decryptage: 'vote-blanc', sources: 'Code électoral, service-public.fr' },
  { id: 'procuration', titre: 'Procuration\u00a0: 3 étapes', tag: 'Élections', image: imgProcuration.src, sujet: 'election-presidentielle',
    description: 'Une demande en ligne, une validation, et la personne de ton choix vote à ta place.',
    decryptage: 'procuration', sources: 'service-public.fr' },
  { id: 'depute-ou-senateur', titre: 'Député ou sénateur\u00a0?', tag: 'Institutions', image: imgSenat.src,
    description: 'Deux chambres, deux façons d’être élu·e, un même rôle\u00a0: voter la loi.',
    decryptage: 'qui-fait-quoi', sources: 'assemblee-nationale.fr, senat.fr' },
  { id: 'encadrement-loyers', titre: 'Encadrement des loyers', tag: 'Logement', image: imgLogement.src,
    description: 'Un loyer maximum fixé par quartier\u00a0: comment ça marche et où ça s’applique.',
    sources: 'service-public.fr' },
  { id: 'qui-peut-voter', titre: 'Qui peut voter\u00a0?', tag: 'Élections', image: imgQuiPeutVoter.src, sujet: 'election-presidentielle',
    description: 'Être français·e, majeur·e et inscrit·e\u00a0: les trois conditions pour voter.',
    decryptage: 'inscription-listes', sources: 'service-public.fr' },
  { id: 'climat-programmes', titre: 'Le climat dans les programmes', tag: 'Climat', image: imgClimat.src,
    description: 'Énergie, transports, rénovation\u00a0: où trouver les propositions sur le climat.',
    sources: 'programmes officiels' },
  { id: 'bourses', titre: 'Bourses\u00a0: qui y a droit\u00a0?', tag: 'Études', image: imgBourses.src,
    description: 'Les bourses sur critères sociaux dépendent des revenus de tes parents et de la distance.',
    sources: 'etudiant.gouv.fr' },
  { id: 'parrainages', titre: '500 parrainages\u00a0?', tag: 'Élections', image: imgDepute.src, sujet: 'election-presidentielle',
    description: 'Pourquoi il faut 500 signatures d’élus pour se présenter, et qui peut les donner.',
    decryptage: 'qui-peut-se-presenter', sources: 'Conseil constitutionnel' },
  { id: 'qui-compte-les-voix', titre: 'Qui compte les voix\u00a0?', tag: 'Élections', image: imgMairie.src, sujet: 'election-presidentielle',
    description: 'Le dépouillement est public\u00a0: n’importe quel électeur peut y participer.',
    decryptage: 'lire-les-resultats', sources: 'service-public.fr' },
];

export const SHORTS: Short[] = FICHES_SHORTS.map((s) => ({ ...s, duree: DUREES.shorts[s.id] }));

export const SHORTS_ACCUEIL = ['vote-blanc', 'procuration', 'depute-ou-senateur', 'encadrement-loyers', 'qui-peut-voter', 'climat-programmes', 'bourses'];

export const duree = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export const dureeLongue = (s: number) =>
  s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${String(s % 60).padStart(2, '0')}` : ''}`;
