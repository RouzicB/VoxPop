// Chapters of the videos. One title per passage of the voice-over: the start times come from the subtitles.
// The pictures are taken from the videos by scripts/videos/vignettes.mjs.
import { horloge } from '../lib/utils';
import { debuts } from './sousTitres';

/** t: label of the start time ("0:18"), secondes: where the player goes. */
export type Chapitre = { t: string; titre: string; image: string; secondes: number };

const TITRES: Record<string, string[]> = {
  'bases-du-scrutin': ['À quoi sert cette élection', 'Une personne, une voix', 'Le premier tour', 'Le second tour', 'Qui peut voter', 'Deux mandats de suite, pas plus'],
  'qui-peut-se-presenter': ['Qui peut être candidat ?', 'Nationalité, âge et droits civiques', 'Les 500 parrainages', '30 départements au minimum', 'La déclaration de patrimoine', 'La liste officielle'],
  'second-tour': ['Comment ça marche ?', 'Gagner dès le premier tour', 'Pourquoi il y a toujours un second tour', 'Les deux finalistes', 'La campagne entre les deux tours', 'Qui gagne à la fin'],
  'vote-blanc': ['Est-ce que ça compte ?', 'Voter blanc, c’est quoi ?', 'Comptés à part depuis 2014', 'L’effet sur les résultats', 'La différence avec le vote nul', 'Et s’il y en a beaucoup ?'],
  procuration: ['La procuration, c’est quoi ?', 'Étape 1 : la demande en ligne', 'Étape 2 : la validation', 'Étape 3 : le jour du vote', 'À qui la donner', 'Quand s’y prendre'],
  'conseil-constitutionnel': ['Qui surveille l’élection ?', 'Neuf membres pour neuf ans', 'Avant : la liste des candidats', 'Pendant : le contrôle des bureaux', 'Après : les réclamations', 'Les résultats officiels'],
  'lire-les-resultats': ['Un soir d’élection', 'Inscrits, votants, exprimés', 'Calculer l’abstention', 'Calculer le score d’un candidat', 'L’erreur à éviter', 'Estimations ou résultats définitifs'],
  'apres-election': ['Et maintenant ?', 'La passation de pouvoir', 'Le nouveau gouvernement', 'Les élections législatives', 'Avec ou sans majorité', 'Ce que deviennent les promesses'],
  'qui-fait-quoi': ['Trois rôles à ne pas confondre', 'Les députés', 'Les sénateurs', 'Leurs deux missions', 'Les ministres', 'Le Premier ministre'],
  'naissance-loi': ['De l’idée au Journal officiel', 'Projet ou proposition de loi', 'Commission, débat et amendements', 'La navette entre les deux chambres', 'En cas de désaccord', 'La promulgation'],
  'role-senat': ['À quoi sert le Sénat ?', '348 sénateurs, élus pour six ans', 'Qui les élit', 'Ce que fait le Sénat', 'En cas de désaccord', 'Il ne peut pas être dissous'],
  'president-premier-ministre': ['Qui décide de quoi ?', 'L’un est élu, l’autre est nommé', 'Le rôle du président', 'Le rôle du Premier ministre', 'La motion de censure', 'La dissolution'],
  cohabitation: ['La cohabitation, c’est quoi ?', 'Comment ça arrive', '1986, 1993 et 1997', 'Ce que fait le Premier ministre', 'Ce que garde le président'],
  'union-europeenne': ['27 pays, des règles communes', 'Les trois institutions', 'La Commission propose', 'Le Parlement vote', 'Le Conseil vote aussi', 'Dans ta vie de tous les jours'],
  'inscription-listes': ['Pourquoi s’inscrire', 'L’inscription automatique à 18 ans', 'Si tu as déménagé', 'Où s’inscrire, avec quels papiers', 'La date limite', 'Vérifier ton inscription'],
  'jour-du-vote': ['Ton premier vote', 'Arriver au bureau de vote', 'L’enveloppe et les bulletins', 'L’isoloir', 'L’urne', 'La signature'],
  'voter-etudiant': ['Loin de chez toi, comment voter ?', 'Nouvelle inscription ou procuration', 'Changer de commune', 'Une seule commune à la fois', 'Choisir qui vote pour toi', 'Vérifier ton bureau de vote'],
  'lire-programme': ['100 pages en cinq minutes', 'Choisir un sujet', 'Objectif ou mesure ?', 'Trois questions à poser', 'Repérer ce qui manque', 'Comparer avec un autre candidat'],
  'chiffre-ou-pas': ['Chiffrée ou non, quelle différence ?', 'Ce que dit une mesure chiffrée', 'Une estimation, pas une certitude', 'Où vérifier les chiffres', 'Et sans chiffre ?'],
  'promesse-mesure': ['Trois mots à distinguer', 'La promesse', 'La proposition', 'La mesure', 'Le rôle du Parlement', 'La question à te poser'],
  'comparer-sans-piege': ['Quatre pièges à éviter', 'Piège 1 : tout mélanger', 'Piège 2 : un chiffre sans source', 'Piège 3 : des durées différentes', 'Piège 4 : l’ordre d’affichage'],
  'fausse-info': ['30 secondes avant d’y croire', 'Qui parle ?', 'De quand ça date ?', 'Qui d’autre en parle ?', 'Attention aux émotions', 'En cas de doute'],
  'verifier-image': ['Une vraie photo peut tromper', 'Le piège du contexte', 'La recherche d’image inversée', 'Remonter à la première publication', 'Recadrages et images d’IA'],
  sondages: ['Que disent les sondages ?', 'L’échantillon', 'La marge d’erreur', '24 % ou 25 % : qui est devant ?', 'Une photo du moment', 'Qui les contrôle'],
  'financement-medias': ['Qui paie l’information ?', 'D’où vient l’argent', 'Grands groupes et indépendants', 'Le service public', 'Le rôle du propriétaire', 'Où trouver cette information'],
  'pourquoi-sources': ['Pourquoi citer ses sources', 'Une source, c’est quoi ?', 'Vérifier par toi-même', 'Deux sources au minimum', 'Signaler une erreur'],
};

export const chapitresVideo = (id: string): Chapitre[] =>
  debuts('decryptages', id).map((debut, i) => {
    const secondes = i ? debut : 0; // the voice starts a little after the picture
    return { t: horloge(secondes), secondes, titre: TITRES[id]?.[i] ?? `Partie ${i + 1}`, image: `/videos/chapitres/${id}-${i + 1}.webp` };
  });
