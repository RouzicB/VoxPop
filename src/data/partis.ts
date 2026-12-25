// "Les partis politiques" (Comprendre): same layout and same length for every party,
// alphabetical order. VoxPop never rates, ranks or recommends a party.
import type { IconName } from '../components/icons/iconData';
import { CANDIDATS_PAR_ID, libelleCandidat, type CandidatId, type PartiId } from './candidats';

export type PresentationParti = {
  id: PartiId;
  /** URL slug */
  slug: string;
  nom: string;
  positionnement: string;
  creation: string;
  nomActuel: string;
  site: string;
  /** Three tags shown on the list card. */
  tags: [string, string, string];
  propositions: { theme: string; texte: string }[];
  /** The person running for the party, or the one it supports when it runs nobody. */
  candidat: CandidatId;
  /** Says so when the candidate comes from another party. */
  soutien?: string;
};

export const ICONES_THEMES: Record<string, IconName> = {
  Démocratie: 'vote', Emploi: 'briefcase', Entreprises: 'trending-up', Europe: 'globe', 'Finances publiques': 'chart-no-axes-column',
  Fiscalité: 'hand-coins', Immigration: 'map', Innovation: 'lightbulb', Institutions: 'landmark', Jeunesse: 'users', Justice: 'scale',
  Logement: 'logement', 'Pouvoir d’achat': 'wallet', Retraites: 'timer', Salaires: 'wallet', 'Services publics': 'library', Sécurité: 'shield',
  Territoires: 'map-pin', Transports: 'repeat', Travail: 'briefcase', École: 'graduation-cap', Écologie: 'leaf', Économie: 'trending-up', Énergie: 'gauge',
};

export const PRESENTATIONS_PARTIS: PresentationParti[] = [
  {
    id: 'dlf', slug: 'debout-la-france', nom: 'Debout la France',
    positionnement: 'Se présente comme un parti gaulliste et souverainiste.',
    creation: '2008', nomActuel: 'Depuis 2014 (ex-Debout la République)', site: 'debout-la-france.fr',
    tags: ['Europe', 'Démocratie', 'Économie'],
    propositions: [
      { theme: 'Europe', texte: 'Remplacer l’Union européenne actuelle par une « Europe des nations », fondée sur la coopération entre États.' },
      { theme: 'Démocratie', texte: 'Créer un référendum d’initiative citoyenne (RIC) pour que les citoyens puissent proposer des lois.' },
      { theme: 'Économie', texte: 'Favoriser les entreprises françaises dans les achats publics (patriotisme économique).' },
      { theme: 'Immigration', texte: 'Réduire fortement l’immigration et durcir l’accès à la nationalité.' },
    ],
    candidat: 'nicolas-dupont-aignan',
  },
  {
    id: 'horizons', slug: 'horizons', nom: 'Horizons',
    positionnement: 'Se présente comme un parti de centre droit.',
    creation: '2021', nomActuel: 'Depuis 2021', site: 'horizonsleparti.fr',
    tags: ['Finances publiques', 'Retraites', 'Territoires'],
    propositions: [
      { theme: 'Finances publiques', texte: 'Réduire la dette et la dépense publique pour revenir à l’équilibre des comptes.' },
      { theme: 'Retraites', texte: 'Relever progressivement l’âge de départ à la retraite.' },
      { theme: 'Territoires', texte: 'Donner plus de pouvoirs et de moyens aux maires et aux collectivités.' },
      { theme: 'Justice', texte: 'Renforcer les moyens de la justice pour accélérer les décisions.' },
    ],
    candidat: 'edouard-philippe',
  },
  {
    id: 'lfi', slug: 'la-france-insoumise', nom: 'La France insoumise',
    positionnement: 'Se présente comme un mouvement de gauche, écologiste et populaire.',
    creation: '2016', nomActuel: 'Depuis 2016', site: 'lafranceinsoumise.fr',
    tags: ['Salaires', 'Retraites', 'Institutions'],
    propositions: [
      { theme: 'Salaires', texte: 'Porter le SMIC à 1 700 € net par mois et bloquer les prix des produits de première nécessité.' },
      { theme: 'Retraites', texte: 'Rétablir le droit à la retraite à 60 ans.' },
      { theme: 'Institutions', texte: 'Passer à une VIe République, rédigée par une assemblée constituante.' },
      { theme: 'Écologie', texte: 'Mettre en place une planification écologique pilotée par l’État.' },
    ],
    candidat: 'jean-luc-melenchon',
  },
  {
    id: 'ecologistes', slug: 'les-ecologistes', nom: 'Les Écologistes',
    positionnement: 'Se présente comme un parti écologiste.',
    creation: '2010', nomActuel: 'Depuis 2023 (ex-Europe Écologie Les Verts)', site: 'lesecologistes.fr',
    tags: ['Logement', 'Fiscalité', 'Énergie'],
    propositions: [
      { theme: 'Logement', texte: 'Lancer un grand plan de rénovation thermique des logements, en commençant par les passoires énergétiques.' },
      { theme: 'Fiscalité', texte: 'Créer un ISF climatique qui tient compte de l’empreinte carbone des patrimoines.' },
      { theme: 'Énergie', texte: 'Sortir progressivement du nucléaire et des énergies fossiles au profit des renouvelables.' },
      { theme: 'Transports', texte: 'Développer le train et les transports publics, y compris les trains de nuit.' },
    ],
    candidat: 'jean-luc-melenchon',
    soutien: 'Pas de candidature : Les Écologistes soutiennent Jean-Luc Mélenchon, après un vote de leurs adhérents en décembre 2026.',
  },
  {
    id: 'lr', slug: 'les-republicains', nom: 'Les Républicains',
    positionnement: 'Se présente comme le parti de la droite républicaine.',
    creation: '2015', nomActuel: 'Depuis 2015 (ex-UMP)', site: 'republicains.fr',
    tags: ['Finances publiques', 'Immigration', 'Sécurité'],
    propositions: [
      { theme: 'Finances publiques', texte: 'Baisser les dépenses publiques et réduire le nombre d’emplois administratifs.' },
      { theme: 'Immigration', texte: 'Durcir les conditions d’entrée et de séjour, avec des quotas votés par le Parlement.' },
      { theme: 'Sécurité', texte: 'Rétablir des peines planchers pour les récidivistes.' },
      { theme: 'Travail', texte: 'Augmenter les salaires nets en baissant les cotisations.' },
    ],
    candidat: 'bruno-retailleau',
  },
  {
    id: 'lo', slug: 'lutte-ouvriere', nom: 'Lutte ouvrière',
    positionnement: 'Se présente comme une organisation communiste révolutionnaire.',
    creation: '1968', nomActuel: 'Depuis 1968', site: 'lutte-ouvriere.org',
    tags: ['Emploi', 'Salaires', 'Entreprises'],
    propositions: [
      { theme: 'Emploi', texte: 'Interdire les licenciements et répartir le travail entre tous, sans perte de salaire.' },
      { theme: 'Salaires', texte: 'Augmenter tous les salaires et les indexer automatiquement sur les prix.' },
      { theme: 'Entreprises', texte: 'Permettre aux travailleurs de contrôler les comptes des entreprises.' },
      { theme: 'Services publics', texte: 'Embaucher massivement dans les hôpitaux, les écoles et les transports.' },
    ],
    candidat: 'nathalie-arthaud',
  },
  {
    id: 'npa', slug: 'nouveau-parti-anticapitaliste', nom: 'Nouveau Parti anticapitaliste',
    positionnement: 'Se présente comme un parti anticapitaliste et internationaliste.',
    creation: '2009', nomActuel: 'Depuis 2009 (succède à la LCR)', site: 'npa-lanticapitaliste.org',
    tags: ['Travail', 'Logement', 'Transports'],
    propositions: [
      { theme: 'Travail', texte: 'Réduire le temps de travail à 32 heures par semaine, sans perte de salaire.' },
      { theme: 'Logement', texte: 'Réquisitionner les logements vides pour loger les personnes qui en ont besoin.' },
      { theme: 'Transports', texte: 'Rendre les transports publics gratuits.' },
      { theme: 'Salaires', texte: 'Porter le SMIC à 1 800 € net par mois.' },
    ],
    candidat: 'jean-luc-melenchon',
    soutien: 'Pas de candidature : le NPA-l’Anticapitaliste soutient Jean-Luc Mélenchon depuis juin 2026.',
  },
  {
    id: 'pcf', slug: 'parti-communiste-francais', nom: 'Parti communiste français',
    positionnement: 'Se présente comme un parti communiste.',
    creation: '1920', nomActuel: 'Depuis 1921 (ex-SFIC)', site: 'pcf.fr',
    tags: ['Énergie', 'Retraites', 'Emploi'],
    propositions: [
      { theme: 'Énergie', texte: 'Nationaliser les grands groupes de l’énergie et miser sur le nucléaire et les renouvelables.' },
      { theme: 'Retraites', texte: 'Rétablir la retraite à 60 ans.' },
      { theme: 'Emploi', texte: 'Instaurer une sécurité d’emploi et de formation pour en finir avec le chômage.' },
      { theme: 'Salaires', texte: 'Augmenter le SMIC et indexer les salaires sur les prix.' },
    ],
    candidat: 'fabien-roussel',
  },
  {
    id: 'ps', slug: 'parti-socialiste', nom: 'Parti socialiste',
    positionnement: 'Se présente comme un parti socialiste et social-démocrate.',
    creation: '1969', nomActuel: 'Depuis 1969 (ex-SFIO)', site: 'parti-socialiste.fr',
    tags: ['Logement', 'Salaires', 'Services publics'],
    propositions: [
      { theme: 'Logement', texte: 'Généraliser l’encadrement des loyers dans les zones tendues.' },
      { theme: 'Salaires', texte: 'Augmenter le SMIC et les bas salaires.' },
      { theme: 'Services publics', texte: 'Investir dans l’école et l’hôpital publics.' },
      { theme: 'Europe', texte: 'Construire une Europe plus sociale et plus écologique.' },
    ],
    candidat: 'raphael-glucksmann',
    soutien: 'Raphaël Glucksmann vient de Place publique. Il a été désigné en octobre 2026 par une primaire organisée avec le Parti socialiste.',
  },
  {
    id: 'rn', slug: 'rassemblement-national', nom: 'Rassemblement national',
    positionnement: 'Se présente comme un parti patriote et souverainiste.',
    creation: '1972', nomActuel: 'Depuis 2018 (ex-Front national)', site: 'rassemblementnational.fr',
    tags: ['Immigration', 'Pouvoir d’achat', 'Jeunesse'],
    propositions: [
      { theme: 'Immigration', texte: 'Organiser un référendum sur l’immigration et instaurer la « priorité nationale » pour le logement social et l’emploi.' },
      { theme: 'Pouvoir d’achat', texte: 'Baisser la TVA sur l’énergie de 20 % à 5,5 %.' },
      { theme: 'Jeunesse', texte: 'Exonérer d’impôt sur le revenu les moins de 30 ans.' },
      { theme: 'Sécurité', texte: 'Instaurer des peines planchers et la perpétuité réelle pour les crimes les plus graves.' },
    ],
    candidat: 'marine-le-pen',
  },
  {
    id: 'reconquete', slug: 'reconquete', nom: 'Reconquête',
    positionnement: 'Se présente comme un parti de droite, attaché à l’identité française.',
    creation: '2021', nomActuel: 'Depuis 2021', site: 'parti-reconquete.fr',
    tags: ['Immigration', 'Fiscalité', 'École'],
    propositions: [
      { theme: 'Immigration', texte: 'Réduire très fortement l’immigration et supprimer le droit du sol.' },
      { theme: 'Fiscalité', texte: 'Baisser les impôts de production et les charges sur les salaires.' },
      { theme: 'École', texte: 'Rétablir l’autorité à l’école, avec le port de l’uniforme.' },
      { theme: 'Sécurité', texte: 'Expulser les étrangers condamnés pour des crimes ou des délits.' },
    ],
    candidat: 'eric-zemmour',
  },
  {
    id: 'renaissance', slug: 'renaissance', nom: 'Renaissance',
    positionnement: 'Se présente comme un parti central, progressiste et pro-européen.',
    creation: '2016', nomActuel: 'Depuis 2022 (ex-En Marche)', site: 'parti-renaissance.fr',
    tags: ['Emploi', 'Europe', 'Énergie'],
    propositions: [
      { theme: 'Emploi', texte: 'Atteindre le plein emploi, avec France Travail et la réforme de l’assurance chômage.' },
      { theme: 'Europe', texte: 'Renforcer l’Union européenne, notamment en matière de défense et d’industrie.' },
      { theme: 'Énergie', texte: 'Construire de nouveaux réacteurs nucléaires et accélérer les énergies renouvelables.' },
      { theme: 'Innovation', texte: 'Investir dans l’industrie et les technologies d’avenir (plan France 2030).' },
    ],
    candidat: 'gabriel-attal',
  },
];

/** "Candidat 2027", or "Soutient en 2027" when the candidate is not a member of the party. */
export const libelleCandidature = (p: PresentationParti) =>
  CANDIDATS_PAR_ID[p.candidat].parti === p.id ? `${libelleCandidat(CANDIDATS_PAR_ID[p.candidat])} 2027` : 'Soutient en 2027';

export const presentationParSlug = (slug: string) => PRESENTATIONS_PARTIS.find((p) => p.slug === slug);
