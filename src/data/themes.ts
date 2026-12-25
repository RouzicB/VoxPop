// Themes, comparison subjects and every candidate's proposal per subject.
// Texts come from the official programmes summary shown in the mock-ups.
import type { IconName } from '../components/icons/iconData';
import type { CandidatId } from './candidats';

export type Teinte = 'rose' | 'moutarde' | 'petrole' | 'sauge';

export type ThemeId =
  | 'logement'
  | 'emploi'
  | 'etudes'
  | 'climat'
  | 'sante-mentale'
  | 'pouvoir-achat'
  | 'securite'
  | 'europe';

export type Sujet = {
  id: string;
  theme: ThemeId;
  titre: string;
  question: string;
  /** null = "Pas de proposition sur ce sujet à ce jour." */
  propositions: Record<CandidatId, string | null>;
};

export type Theme = {
  id: ThemeId;
  titre: string;
  icone: IconName;
  teinte: Teinte;
  intro: string;
  sujets: Sujet[];
};

type Code = 'IH' | 'TL' | 'CV' | 'AD' | 'HM' | 'JM' | 'SC' | 'LP' | 'MG' | 'NG' | 'MF' | 'YLG';
const CODES: Record<Code, CandidatId> = {
  IH: 'ines-haddad',
  TL: 'thomas-lefevre',
  CV: 'claire-vasseur',
  AD: 'antoine-delmas',
  HM: 'helene-marchal',
  JM: 'julien-morel',
  SC: 'sophie-castel',
  LP: 'laurent-pichon',
  MG: 'mathieu-garnier',
  NG: 'nathalie-giraud',
  MF: 'melanie-ferrand',
  YLG: 'yann-le-goff',
};

/** Compact source: "CODE=text|CODE=text…"; "-" means no proposal yet. */
function props(src: string): Record<CandidatId, string | null> {
  const out = {} as Record<CandidatId, string | null>;
  for (const part of src.split('|')) {
    const i = part.indexOf('=');
    const code = part.slice(0, i).trim() as Code;
    const text = part.slice(i + 1).trim();
    out[CODES[code]] = text === '-' ? null : text;
  }
  return out;
}

const s = (theme: ThemeId, id: string, titre: string, question: string, src: string): Sujet => ({
  id,
  theme,
  titre,
  question,
  propositions: props(src),
});

export const THEMES: Theme[] = [
  {
    id: 'logement',
    titre: 'Logement',
    icone: 'logement',
    teinte: 'rose',
    intro: 'Se loger pendant ses études ou au premier emploi : loyers, aides, résidences et colocation.',
    sujets: [
      s('logement', 'loyers-etudiants', 'Loyers étudiants', 'Que proposent les candidats pour les loyers étudiants ?',
        'JM=Interdire les hausses de loyer dans les logements mal isolés.|LP=Aider les étudiants à s’installer dans les villes moyennes, où les loyers sont plus bas.|MF=Bloquer les loyers et les faire contrôler par les locataires.|MG=Alléger les normes de construction pour bâtir plus vite.|YLG=Plafonner les loyers à 20 % du revenu.|TL=Construire davantage de logements pour faire baisser les loyers.|HM=Étendre la caution gratuite à tous les étudiants.|IH=Généraliser l’encadrement des loyers dans les villes universitaires.|AD=Mieux protéger les propriétaires pour les inciter à louer.|NG=Geler les loyers et interdire les expulsions sans relogement.|CV=Baisser et plafonner les loyers dans les grandes villes.|SC=Réduire les impôts des propriétaires qui louent à un étudiant.'),
      s('logement', 'apl', 'APL', 'Que proposent les candidats pour les APL ?',
        'YLG=Augmenter les APL et geler les loyers.|NG=Revaloriser les APL chaque année en suivant les loyers.|LP=-|HM=Verser les APL automatiquement, sans demande à faire.|SC=Calculer les APL sur les revenus du mois en cours.|MG=Donner la priorité aux Français pour les aides au logement.|AD=Demander une durée minimale de résidence en France pour toucher les APL.|JM=Relever les APL dans les villes où les loyers sont les plus élevés.|TL=Fusionner les APL et les bourses dans une aide unique.|CV=Augmenter les APL pour les moins de 25 ans.|MF=Financer les aides au logement par une taxe sur les grands groupes.|IH=Verser les APL dès le premier mois de location.'),
      s('logement', 'logement-social-etudiant', 'Logement social étudiant', 'Que proposent les candidats pour le logement social étudiant ?',
        'YLG=Doubler le nombre de chambres gérées par les Crous.|SC=Donner aux maires plus de poids dans l’attribution des logements sociaux.|NG=Construire des logements publics dans chaque ville universitaire.|TL=Construire des logements étudiants à loyer réduit près des campus.|MF=Réquisitionner les logements vides pour loger étudiants et travailleurs.|IH=Réserver une part des logements sociaux aux étudiants boursiers.|HM=Construire des résidences étudiantes sur les terrains de l’État.|JM=Transformer des bureaux vides en résidences étudiantes.|AD=Vendre une partie des logements sociaux à leurs occupants.|CV=Simplifier la demande de logement social en ligne.|MG=Lancer un plan de construction de logements étudiants sur cinq ans.|LP=Construire des résidences étudiantes dans les villes moyennes.'),
      s('logement', 'colocation', 'Colocation', 'Que proposent les candidats pour la colocation ?',
        'IH=Créer un bail de colocation simplifié pour les étudiants.|CV=Aider les propriétaires qui louent en colocation à des étudiants.|AD=-|YLG=Interdire les frais d’agence pour les colocations.|MG=Créer un bail unique pour simplifier la colocation.|LP=Baisser les impôts des propriétaires qui louent à des colocataires.|HM=Étendre la caution gratuite à tous les colocataires.|MF=-|SC=Proposer un état des lieux numérique partagé entre colocataires.|NG=Plafonner le prix des chambres en colocation.|JM=Soutenir les colocations entre étudiants et personnes âgées.|TL=Encadrer le loyer des colocations à la chambre.'),
    ],
  },
  {
    id: 'emploi',
    titre: 'Emploi et stages',
    icone: 'briefcase',
    teinte: 'moutarde',
    intro: 'Entrer dans la vie active : stages, premier contrat, apprentissage et salaires.',
    sujets: [
      s('emploi', 'remuneration-des-stages', 'Rémunération des stages', 'Que proposent les candidats pour la rémunération des stages ?',
        'MF=Payer chaque stagiaire comme un salarié débutant.|LP=Obliger les grandes entreprises à réserver des stages aux lycéens du territoire.|IH=Payer tous les stages dès le premier jour, à hauteur d’un demi-SMIC au moins.|HM=Créer une plateforme publique d’offres de stage pour les élèves sans réseau.|JM=Interdire les stages non rémunérés de plus de deux semaines.|MG=Exonérer d’impôt les revenus de stage des moins de 25 ans.|SC=Donner une prime aux petites entreprises qui prennent des stagiaires.|NG=Compter chaque mois de stage dans le calcul de la retraite.|YLG=Remplacer les stages longs par des contrats de travail.|CV=Aligner la gratification des stages de master sur le SMIC.|TL=Réduire les charges des entreprises qui embauchent leur stagiaire en CDI.|AD=-'),
      s('emploi', 'premier-emploi', 'Premier emploi', 'Que proposent les candidats pour le premier emploi ?',
        'YLG=Passer à 32 heures par semaine pour créer des emplois.|NG=Embaucher des jeunes dans les services publics avec un statut stable.|AD=Alléger les charges des entreprises qui recrutent un premier salarié.|MF=Interdire les licenciements et répartir le travail entre tous.|MG=Exonérer d’impôt les entreprises créées par des moins de 30 ans.|CV=Créer des emplois publics pour les jeunes dans la transition écologique.|IH=Garantir un emploi ou une formation à chaque jeune quatre mois après ses études.|LP=Favoriser dans les marchés publics les entreprises qui embauchent des jeunes en France.|TL=Supprimer les charges sur le premier CDI des moins de 26 ans.|HM=Étendre le contrat d’engagement jeune aux diplômés sans emploi.|JM=Ouvrir un revenu minimum dès 18 ans pendant la recherche d’emploi.|SC=Faire suivre chaque jeune par un conseiller unique jusqu’à son embauche.'),
      s('emploi', 'apprentissage', 'Apprentissage', 'Que proposent les candidats pour l’apprentissage ?',
        'YLG=Payer les apprentis au moins au SMIC, quel que soit leur âge.|MF=-|SC=Confier aux régions et aux branches la carte des formations.|IH=Réserver les aides aux petites entreprises et aux premiers diplômes.|JM=Financer en priorité les formations aux métiers de la rénovation.|LP=Créer des internats pour les apprentis loin de leur entreprise.|NG=Relever le salaire des apprentis et limiter les ruptures de contrat.|MG=Verser un complément de salaire de l’État aux apprentis.|AD=Revaloriser les métiers manuels dès le collège avec des classes dédiées.|CV=Donner la priorité aux lycées professionnels publics.|HM=Maintenir un million d’apprentis par an.|TL=Ouvrir l’apprentissage dès 14 ans pour les élèves volontaires.'),
      s('emploi', 'salaires-des-jeunes', 'Salaires des jeunes', 'Que proposent les candidats pour les salaires des jeunes ?',
        'AD=Baisser les cotisations pour augmenter le salaire net.|NG=Relever les salaires du public et du privé.|IH=Organiser chaque année une négociation sur les salaires dans chaque branche.|CV=Limiter l’écart de salaire de 1 à 20 dans chaque entreprise.|TL=Défiscaliser les heures supplémentaires.|JM=Rendre publics les écarts de salaire entre femmes et hommes.|LP=Augmenter le salaire net en finançant autrement une partie des cotisations.|MG=Exonérer de cotisations les hausses de salaire accordées par les entreprises.|HM=Faciliter les primes de partage des bénéfices dans les petites entreprises.|YLG=Augmenter tous les salaires de 400 euros net par mois.|SC=Baisser les cotisations sur les salaires moyens.|MF=Indexer les salaires sur les prix, sous le contrôle des salariés.'),
    ],
  },
  {
    id: 'etudes',
    titre: 'Études et bourses',
    icone: 'graduation-cap',
    teinte: 'petrole',
    intro: 'Accéder aux études supérieures et les financer : bourses, admission, frais et vie étudiante.',
    sujets: [
      s('etudes', 'montant-des-bourses', 'Montant des bourses', 'Que proposent les candidats pour les bourses étudiantes ?',
        'NG=Créer un revenu étudiant financé par une cotisation des entreprises.|CV=Créer une allocation d’autonomie pour tous les étudiants.|JM=Créer un revenu étudiant qui ne dépend pas des ressources des parents.|TL=Réserver une bourse au mérite aux meilleurs bacheliers de chaque lycée.|SC=Fusionner les aides étudiantes en un seul versement mensuel.|YLG=Verser un présalaire à tous les étudiants.|IH=Augmenter les bourses et les verser douze mois sur douze.|MG=Relever les bourses des étudiants qui travaillent à côté de leurs études.|LP=Créer un prêt étudiant public à taux zéro.|MF=Verser à chaque étudiant de quoi étudier sans travailler à côté.|AD=Lier les bourses à l’assiduité et aux résultats.|HM=Verser automatiquement les bourses, sans dossier à remplir.'),
      s('etudes', 'entree-dans-le-superieur', 'Entrée dans le supérieur', 'Que proposent les candidats pour l’entrée dans le supérieur ?',
        'JM=Remplacer Parcoursup par un système sans classement des élèves.|MG=Remplacer Parcoursup par une orientation décidée avec le lycée.|MF=Supprimer toute sélection à l’entrée de l’université.|LP=Rétablir un baccalauréat fondé sur des épreuves finales nationales.|NG=Ouvrir des places dans toutes les filières en tension.|IH=Rendre publics les critères de tri de chaque formation.|HM=Garder Parcoursup et raccourcir les délais de réponse.|AD=Instaurer un examen d’entrée à l’université.|TL=Laisser les universités choisir leurs étudiants sur dossier.|SC=Renforcer l’orientation dès la seconde avec des heures dédiées.|CV=Supprimer Parcoursup et ouvrir plus de places à l’université.|YLG=Garantir à chaque bachelier la filière de son choix.'),
      s('etudes', 'frais-d-inscription', 'Frais d’inscription', 'Que proposent les candidats pour les frais d’inscription ?',
        'LP=-|HM=-|NG=Supprimer les frais d’inscription et la contribution de vie étudiante.|JM=Aligner les frais des étudiants étrangers sur ceux des étudiants français.|AD=Augmenter les frais des étudiants venus de pays hors Union européenne.|SC=Calculer les frais d’inscription selon les revenus des parents.|YLG=Supprimer tous les frais et ouvrir l’université à tous.|TL=Laisser les universités fixer leurs frais dans une limite nationale.|IH=Geler les frais d’inscription à l’université pendant cinq ans.|CV=Rendre l’inscription à l’université gratuite.|MG=Maintenir les frais actuels pour les étudiants français.|MF=Rendre les études gratuites du primaire à l’université.'),
      s('etudes', 'repas-et-vie-etudiante', 'Repas et vie étudiante', 'Que proposent les candidats pour la vie étudiante ?',
        'AD=Confier aux régions la gestion des résidences et des restaurants.|TL=-|HM=Étendre les aides au sport à tous les étudiants.|JM=Servir des repas bio et locaux, avec une option végétarienne chaque jour.|LP=Approvisionner les restaurants universitaires auprès d’agriculteurs français.|IH=Proposer le repas à 1 euro à tous les étudiants.|SC=Créer une carte unique pour les repas, les transports et la culture.|NG=Embaucher dans les Crous et rouvrir les restaurants fermés.|MF=Rendre gratuits les repas dans les restaurants universitaires.|YLG=Recruter du personnel pour les Crous et la médecine universitaire.|CV=Rendre gratuits les restaurants universitaires pour les boursiers.|MG=Offrir le train aux 18-25 ans en heures creuses.'),
    ],
  },
  {
    id: 'climat',
    titre: 'Climat',
    icone: 'leaf',
    teinte: 'sauge',
    intro: 'Réduire les émissions et s’adapter : énergie, transports, logements et agriculture.',
    sujets: [
      s('climat', 'electricite-de-demain', 'Électricité de demain', 'Que proposent les candidats pour l’électricité de demain ?',
        'CV=Viser 100 % d’énergies renouvelables en 2050.|JM=Sortir progressivement du nucléaire au profit des renouvelables.|SC=Associer nucléaire et renouvelables dans un plan sur trente ans.|MF=Placer les groupes de l’énergie sous le contrôle des salariés.|MG=Relancer le nucléaire et suspendre les chantiers éoliens.|HM=Construire de nouveaux réacteurs et accélérer les renouvelables.|AD=Relancer le nucléaire et arrêter les nouvelles éoliennes.|LP=Lancer un programme nucléaire et produire les panneaux solaires en France.|TL=Construire de nouveaux réacteurs et simplifier les procédures.|NG=Miser sur le nucléaire et les renouvelables avec un service public unique.|IH=Développer les renouvelables et garder les réacteurs actuels pendant la transition.|YLG=Arrêter le nucléaire et nationaliser le secteur de l’énergie.'),
      s('climat', 'transports', 'Transports', 'Que proposent les candidats pour les transports ?',
        'NG=Relancer le fret ferroviaire public.|TL=Rénover les petites lignes et les routes des zones rurales.|CV=Rendre gratuits les transports du quotidien pour les moins de 25 ans.|JM=Développer le train et les transports publics, y compris les trains de nuit.|HM=Prolonger la location de voitures électriques à prix réduit.|MF=Rendre gratuits les trajets entre le domicile et le travail.|YLG=Rendre gratuits les transports en commun partout en France.|AD=Supprimer les zones à faibles émissions.|SC=Construire des réseaux de trains express autour des grandes villes.|LP=Rouvrir des gares fermées dans les petites communes.|MG=Nationaliser les autoroutes pour baisser les péages.|IH=Créer un abonnement national à prix unique pour les trains régionaux et les bus.'),
      s('climat', 'renovation-des-logements', 'Rénovation des logements', 'Que proposent les candidats pour la rénovation des logements ?',
        'HM=Simplifier les aides avec un seul guichet par département.|YLG=Réquisitionner les logements vides et les rénover.|AD=-|SC=Confier les aides à la rénovation aux communes et aux départements.|TL=Laisser plus de temps aux propriétaires pour rénover.|CV=Planifier la rénovation complète de centaines de milliers de logements par an.|JM=Commencer par les passoires énergétiques avec un grand plan de travaux.|LP=Réserver les aides aux matériaux fabriqués en France.|MF=Faire payer la rénovation par les grands groupes du bâtiment.|MG=Assouplir l’interdiction de louer les logements mal isolés.|NG=Rénover d’abord les logements sociaux avec un financement public.|IH=Avancer le coût des travaux aux ménages modestes, sans reste à payer.'),
      s('climat', 'agriculture', 'Agriculture', 'Que proposent les candidats pour l’agriculture ?',
        'AD=Taxer les produits agricoles qui ne respectent pas les normes françaises.|IH=Aider pendant cinq ans les fermes qui passent au bio.|NG=Garantir un prix d’achat minimum aux agriculteurs.|LP=Réserver les cantines publiques aux produits français.|TL=Ne pas ajouter de normes françaises aux règles européennes.|SC=Aider les agriculteurs à stocker l’eau et à s’adapter au climat.|MF=-|YLG=Soutenir les petites fermes et arrêter l’élevage industriel.|JM=Sortir des pesticides de synthèse d’ici quinze ans.|MG=Sortir des accords de libre-échange pour protéger les agriculteurs.|HM=Financer des alternatives aux pesticides avant de les interdire.|CV=Interdire les pesticides les plus dangereux et fixer des prix planchers.'),
    ],
  },
  {
    id: 'sante-mentale',
    titre: 'Santé mentale',
    icone: 'heart-pulse',
    teinte: 'rose',
    intro: 'Prendre soin de soi et trouver de l’aide : psychologues, prévention, écrans et hôpital.',
    sujets: [
      s('sante-mentale', 'acces-aux-psychologues', 'Accès aux psychologues', 'Que proposent les candidats pour l’accès aux psychologues ?',
        'HM=Augmenter le nombre de séances prises en charge chaque année.|CV=Rembourser entièrement les séances chez le psychologue.|MG=Aider les soignants à s’installer dans les déserts médicaux.|IH=Rembourser les séances chez le psychologue sans passer par un médecin.|YLG=Rendre tous les soins psychologiques gratuits.|TL=Former plus de psychologues et de psychiatres dans les régions qui en manquent.|LP=Installer un psychologue dans les maisons de santé des petites villes.|SC=Créer des équipes mobiles de psychologues pour les zones rurales.|JM=Ouvrir des maisons de santé avec un psychologue dans chaque canton.|NG=Embaucher des psychologues dans les centres de santé publics.|MF=Embaucher massivement dans les hôpitaux et les centres de soins.|AD=Former davantage de psychiatres et de psychologues.'),
      s('sante-mentale', 'ecole-et-universite', 'École et université', 'Que proposent les candidats pour la santé mentale à l’école et à l’université ?',
        'IH=Recruter des psychologues dans chaque université.|JM=Adapter les rythmes scolaires et réduire le nombre d’élèves par classe.|SC=Proposer un bilan de santé mentale gratuit à 16 et 20 ans.|YLG=Réduire les effectifs des classes et recruter du personnel soignant.|CV=Recruter des infirmières et des psychologues dans tous les lycées.|LP=-|MG=Créer des établissements spécialisés pour les élèves harceleurs.|AD=Changer d’établissement les élèves harceleurs plutôt que les victimes.|TL=Désigner un adulte référent contre le harcèlement dans chaque école.|HM=Former tous les enseignants aux premiers secours en santé mentale.|MF=Embaucher des soignants dans chaque établissement scolaire.|NG=Doubler le nombre de médecins et d’infirmières scolaires.'),
      s('sante-mentale', 'ecrans-et-reseaux-sociaux', 'Écrans et réseaux sociaux', 'Que proposent les candidats pour les écrans et les réseaux sociaux ?',
        'MF=Retirer aux grands groupes le contrôle des plateformes.|AD=Interdire le téléphone dans tous les établissements, lycées compris.|JM=Taxer les plateformes pour financer la prévention.|NG=-|SC=Enseigner l’usage des écrans dès l’école primaire.|LP=Donner aux parents un outil de contrôle gratuit sur tous les téléphones.|TL=Interdire les réseaux sociaux avant 15 ans.|YLG=-|CV=Interdire la publicité ciblée destinée aux mineurs.|IH=Obliger les plateformes à proposer un fil sans recommandations.|MG=-|HM=Fixer une majorité numérique à 15 ans avec contrôle de l’âge.'),
      s('sante-mentale', 'urgences-et-hopital', 'Urgences et hôpital', 'Que proposent les candidats pour les urgences psychiatriques ?',
        'SC=Créer un centre d’accueil de crise par département.|CV=Lancer un plan d’embauche à l’hôpital public, psychiatrie comprise.|TL=Mieux payer les psychiatres qui font des gardes.|AD=Rouvrir des lits de psychiatrie dans chaque département.|YLG=Rouvrir les lits fermés depuis vingt ans.|JM=Développer les soins de proximité pour éviter l’hospitalisation.|HM=Renforcer les lignes d’écoute joignables jour et nuit.|LP=Arrêter les fermetures d’hôpitaux de proximité.|NG=Reprendre la dette des hôpitaux et former plus de soignants.|MF=Embaucher jusqu’à ce que chaque service soit au complet.|MG=Réduire les postes administratifs pour embaucher des soignants.|IH=Rouvrir des lits de psychiatrie pour les adolescents.'),
    ],
  },
  {
    id: 'pouvoir-achat',
    titre: 'Pouvoir d’achat',
    icone: 'wallet',
    teinte: 'moutarde',
    intro: 'Vivre avec son budget : salaire minimum, factures, courses et impôts.',
    sujets: [
      s('pouvoir-achat', 'smic-et-bas-salaires', 'SMIC et bas salaires', 'Que proposent les candidats pour le SMIC et les bas salaires ?',
        'NG=Augmenter le SMIC et indexer les salaires sur les prix.|CV=Porter le SMIC à 1 600 euros net par mois.|JM=Relever le SMIC et réduire les écarts de salaire.|HM=Augmenter la prime d’activité pour les salariés au SMIC.|AD=Rendre aux salariés une partie des cotisations sur les bas salaires.|SC=Baisser les cotisations pour que le travail rapporte plus.|LP=Augmenter le SMIC net grâce à une baisse de cotisations.|MG=Encourager les hausses de salaire en baissant les cotisations patronales.|YLG=Fixer le SMIC à 1 800 euros net.|TL=Rapprocher le salaire net du brut en baissant les cotisations.|IH=Augmenter le SMIC et négocier les salaires branche par branche.|MF=Fixer le salaire minimum à 2 000 euros net.'),
      s('pouvoir-achat', 'factures-d-energie', 'Factures d’énergie', 'Que proposent les candidats pour les factures d’énergie ?',
        'SC=Cibler le chèque énergie sur les ménages modestes.|IH=Baisser la TVA sur les premières consommations d’électricité.|JM=Créer un tarif progressif : les premiers usages coûtent moins cher.|TL=Baisser les taxes sur l’électricité.|AD=Supprimer les taxes qui financent l’éolien sur les factures.|MG=Baisser la TVA sur l’énergie à 5,5 %.|NG=Revenir à un tarif réglementé pour tous, fixé par un service public.|MF=Bloquer les prix et ouvrir les comptes des groupes de l’énergie.|HM=Stabiliser les prix avec des contrats de long terme.|YLG=Interdire les coupures d’électricité toute l’année.|LP=Sortir du marché européen de l’électricité.|CV=Bloquer les prix et rendre gratuits les premiers kilowattheures.'),
      s('pouvoir-achat', 'prix-des-courses', 'Prix des courses', 'Que proposent les candidats pour le prix des courses ?',
        'HM=Obliger les magasins à signaler les produits dont la quantité baisse.|SC=Développer les marchés de producteurs avec les communes.|JM=Créer un chèque alimentaire pour acheter des produits bio et locaux.|YLG=Geler les prix des produits de base.|MF=Faire contrôler les prix par les salariés et les consommateurs.|IH=Encadrer les marges sur un panier de produits de première nécessité.|AD=Baisser les taxes sur les produits fabriqués en France.|LP=Afficher l’origine et la marge sur chaque produit.|TL=Renforcer la concurrence entre les enseignes.|NG=Taxer les marges des grands distributeurs pour baisser les prix.|MG=Supprimer la TVA sur cent produits de première nécessité.|CV=Bloquer les prix des produits de première nécessité.'),
      s('pouvoir-achat', 'impots', 'Impôts', 'Que proposent les candidats pour les impôts ?',
        'MG=Remplacer l’impôt sur la fortune immobilière par un impôt sur la fortune financière.|NG=Taxer davantage les dividendes que le travail.|YLG=Supprimer les impôts indirects et taxer les profits.|SC=Réduire la dette avant de baisser les impôts.|TL=Baisser les impôts en réduisant les dépenses de l’État.|CV=Créer plus de tranches pour rendre l’impôt sur le revenu plus progressif.|IH=Créer un impôt sur les très hauts patrimoines.|MF=Supprimer la TVA et taxer les grandes fortunes.|HM=Ne pas augmenter les impôts des ménages pendant cinq ans.|JM=Créer un ISF climatique qui tient compte de l’empreinte carbone.|LP=Renforcer la lutte contre l’évasion fiscale.|AD=Baisser les impôts sur la transmission des entreprises familiales.'),
    ],
  },
  {
    id: 'securite',
    titre: 'Sécurité',
    icone: 'shield',
    teinte: 'petrole',
    intro: 'Être protégé au quotidien et en ligne : police, justice, violences et cyberharcèlement.',
    sujets: [
      s('securite', 'police-du-quotidien', 'Police du quotidien', 'Que proposent les candidats pour la police du quotidien ?',
        'IH=Rétablir une police de proximité dans les quartiers.|MF=Donner aux habitants un droit de contrôle sur la police.|YLG=Interdire les armes de la police pendant les manifestations.|LP=Rouvrir des gendarmeries dans les zones rurales.|HM=Alléger les tâches administratives pour mettre plus de policiers sur le terrain.|JM=Remettre un récépissé à chaque contrôle d’identité.|AD=Augmenter le nombre de policiers et renforcer leur protection juridique.|MG=Créer une présomption de légitime défense pour les policiers.|SC=Donner plus de pouvoirs aux polices municipales.|NG=Rouvrir des commissariats de quartier avec des effectifs stables.|CV=Créer une police de proximité contrôlée par une autorité indépendante.|TL=Recruter des policiers et armer toutes les polices municipales.'),
      s('securite', 'justice', 'Justice', 'Que proposent les candidats pour la justice ?',
        'IH=Recruter des magistrats et des greffiers pour réduire les délais.|TL=Rétablir des peines minimales pour les récidivistes.|LP=Construire des places de prison et appliquer toutes les peines.|CV=Développer les peines alternatives à la prison.|SC=Construire des prisons adaptées aux courtes peines.|AD=Juger comme des adultes les mineurs de 16 ans dans les cas les plus graves.|JM=Financer la prévention et la réinsertion autant que les prisons.|MG=Supprimer les réductions de peine automatiques.|NG=Doubler le budget de la justice et de l’aide juridictionnelle.|MF=Donner les mêmes moyens de défense à tous, quels que soient les revenus.|YLG=Fermer les prisons pour mineurs et miser sur l’éducatif.|HM=Juger plus vite les délits du quotidien.'),
      s('securite', 'violences-sexistes-et-sexuelles', 'Violences sexistes et sexuelles', 'Que proposent les candidats pour la lutte contre les violences sexistes et sexuelles ?',
        'JM=Former tous les policiers et magistrats à l’accueil des victimes.|NG=Créer des places d’hébergement d’urgence dans chaque département.|SC=Ouvrir une maison d’accueil des victimes par département.|AD=Alourdir les peines et limiter leurs aménagements.|TL=Généraliser le bracelet qui empêche un conjoint violent d’approcher.|IH=Créer des tribunaux spécialisés dans les violences faites aux femmes.|CV=Consacrer un milliard d’euros par an à la lutte contre ces violences.|LP=Éloigner le conjoint violent dès la première plainte.|MG=Créer un fichier des auteurs de harcèlement de rue.|MF=Financer des centres d’accueil pour les femmes dans toutes les villes.|HM=Permettre de porter plainte à l’hôpital dans tous les départements.|YLG=Voter une loi globale rédigée avec les associations féministes.'),
      s('securite', 'cyberharcelement', 'Cyberharcèlement', 'Que proposent les candidats pour la lutte contre le cyberharcèlement ?',
        'LP=Suspendre les comptes des harceleurs condamnés.|TL=Identifier plus vite les auteurs sur décision d’un juge.|AD=-|MF=Former le personnel des écoles à repérer le harcèlement.|HM=Généraliser le dépôt de plainte en ligne pour les mineurs.|JM=-|IH=-|SC=Former un policier référent dans chaque commissariat.|NG=Recruter des enquêteurs spécialisés dans le numérique.|CV=Créer un service public d’aide aux victimes en ligne.|MG=Alourdir les amendes des plateformes qui ne coopèrent pas.|YLG=Développer la prévention à l’école plutôt que les sanctions.'),
    ],
  },
  {
    id: 'europe',
    titre: 'Europe',
    icone: 'globe',
    teinte: 'sauge',
    intro: 'La place de la France dans l’Union : décisions, défense, commerce et mobilité.',
    sujets: [
      s('europe', 'role-de-l-union-europeenne', 'Rôle de l’Union européenne', 'Que proposent les candidats pour le rôle de l’Union européenne ?',
        'MF=Construire une Europe des travailleurs, sans frontières.|AD=Rendre aux États leurs pouvoirs et limiter ceux de la Commission.|SC=Avancer sur certains sujets avec un groupe de pays volontaires.|IH=Renforcer l’Europe sociale avec un salaire minimum dans chaque pays.|TL=Recentrer l’Union sur l’industrie, les frontières et l’énergie.|MG=Faire primer le droit français sur le droit européen.|HM=Renforcer l’Union, notamment en matière de défense et d’industrie.|CV=Renégocier les traités et ne pas appliquer les règles contraires au programme.|LP=Remplacer l’Union actuelle par une Europe des nations.|YLG=Rompre avec les traités actuels et coopérer entre les peuples.|NG=Sortir des règles budgétaires européennes pour financer les services publics.|JM=Aller vers une Europe fédérale et écologique.'),
      s('europe', 'defense', 'Défense', 'Que proposent les candidats pour la défense européenne ?',
        'JM=Créer une défense commune contrôlée par le Parlement européen.|CV=Sortir du commandement intégré de l’OTAN.|YLG=Baisser les dépenses militaires et quitter l’OTAN.|MG=Refuser une armée européenne et acheter du matériel français.|HM=Créer un fonds européen pour financer la défense.|TL=Augmenter le budget militaire et garder une dissuasion nationale.|IH=Acheter du matériel militaire en commun entre pays européens.|LP=Quitter le commandement intégré de l’OTAN.|SC=Renforcer le lien entre l’OTAN et la défense européenne.|AD=Renforcer l’armée française avant toute défense commune.|NG=Relancer les négociations internationales pour le désarmement.|MF=S’opposer à la hausse des budgets militaires.'),
      s('europe', 'accords-commerciaux', 'Accords commerciaux', 'Que proposent les candidats pour les accords commerciaux ?',
        'CV=Mettre fin aux accords de libre-échange.|AD=Instaurer des droits de douane aux frontières de l’Europe.|MF=S’opposer aux accords qui mettent les travailleurs en concurrence.|JM=Taxer le carbone des produits importés.|YLG=Annuler la dette des pays du Sud et revoir les accords signés avec eux.|HM=Exiger les mêmes normes pour les produits importés.|SC=-|NG=Faire voter les citoyens sur les grands accords commerciaux.|TL=Refuser l’accord avec le Mercosur sans règles identiques pour tous.|MG=Donner au Parlement français le dernier mot sur chaque accord.|LP=Rétablir des droits de douane sur les produits concurrents.|IH=Lier les accords au respect du climat et du droit du travail.'),
      s('europe', 'erasmus-et-mobilite', 'Erasmus et mobilité', 'Que proposent les candidats pour Erasmus et la mobilité en Europe ?',
        'IH=Doubler l’aide Erasmus des étudiants boursiers.|MG=-|AD=Recentrer Erasmus sur les filières scientifiques et techniques.|HM=Permettre à un jeune sur deux de passer six mois en Europe avant 25 ans.|YLG=Ouvrir Erasmus à tous, sans condition de nationalité.|MF=-|JM=Offrir un billet de train européen à chaque jeune de 18 ans.|CV=-|TL=Ouvrir Erasmus à plus d’apprentis.|LP=Développer les échanges avec les pays francophones.|SC=Créer des diplômes communs entre universités européennes.|NG=Étendre Erasmus aux lycées professionnels.'),
    ],
  },
];

/** One-line description of each subject, shown on the theme page. */
const DESCRIPTIONS: Record<string, string> = {
  'loyers-etudiants': 'Le prix des loyers dans les villes étudiantes et les règles qui les encadrent.',
  apl: 'L’aide au logement : son montant, son calcul et les personnes qui y ont droit.',
  'logement-social-etudiant': 'Les résidences du Crous, les places disponibles et la façon de les attribuer.',
  colocation: 'Le bail, le partage du loyer et les droits de chaque colocataire.',
  'remuneration-des-stages': 'Le montant versé aux stagiaires et la durée à partir de laquelle il est obligatoire.',
  'premier-emploi': 'Les aides et les contrats proposés aux jeunes qui cherchent un premier poste.',
  apprentissage: 'L’alternance entre école et entreprise : aides, salaires et places disponibles.',
  'salaires-des-jeunes': 'Le salaire à l’embauche, les écarts entre les métiers et les hausses de salaire.',
  'montant-des-bourses': 'Qui reçoit une bourse, combien elle rapporte et quand elle est versée.',
  'entree-dans-le-superieur': 'Parcoursup, les critères d’admission et le nombre de places par filière.',
  'frais-d-inscription': 'Le coût d’une année à l’université et les règles pour les étudiants étrangers.',
  'repas-et-vie-etudiante': 'Les restaurants universitaires, les transports, le sport et la culture.',
  'electricite-de-demain': 'La place du nucléaire et des énergies renouvelables dans les années à venir.',
  transports: 'Le train, les transports en commun et la voiture au quotidien.',
  'renovation-des-logements': 'L’isolation des bâtiments et les aides pour payer les travaux.',
  agriculture: 'Les pesticides, l’eau et le revenu des agriculteurs.',
  'acces-aux-psychologues': 'Le remboursement des séances et le nombre de professionnels près de chez soi.',
  'ecole-et-universite': 'La prévention, l’écoute et la lutte contre le harcèlement pendant les études.',
  'ecrans-et-reseaux-sociaux': 'L’âge d’accès aux réseaux, les algorithmes et le temps passé en ligne.',
  'urgences-et-hopital': 'La prise en charge en cas de crise et les lits disponibles en psychiatrie.',
  'smic-et-bas-salaires': 'Le salaire minimum et ce qui reste une fois les cotisations payées.',
  'factures-d-energie': 'Le prix de l’électricité, du gaz et des carburants.',
  'prix-des-courses': 'Le prix des produits alimentaires et les marges des magasins.',
  impots: 'Qui paie quoi : impôt sur le revenu, TVA et patrimoine.',
  'police-du-quotidien': 'La présence sur le terrain, les contrôles et le lien avec les habitants.',
  justice: 'Les délais des tribunaux, les peines et la prévention de la récidive.',
  'violences-sexistes-et-sexuelles': 'Le dépôt de plainte, la protection des victimes et les peines.',
  cyberharcelement: 'Le retrait des contenus, la plainte en ligne et l’aide aux victimes.',
  'role-de-l-union-europeenne': 'Ce qui se décide à Bruxelles et ce qui se décide en France.',
  defense: 'L’armée, l’OTAN et les projets communs entre pays européens.',
  'accords-commerciaux': 'Les échanges avec les autres pays et les normes des produits importés.',
  'erasmus-et-mobilite': 'Étudier, se former ou voyager dans un autre pays d’Europe.',
};

export const descriptionSujet = (sujet: Sujet) => DESCRIPTIONS[sujet.id] ?? '';
export const nbPropositions = (sujet: Sujet) => Object.values(sujet.propositions).filter(Boolean).length;

export const THEMES_PAR_ID = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<ThemeId, Theme>;

export function trouverSujet(themeId: string, sujetId: string): { theme: Theme; sujet: Sujet } | null {
  const theme = THEMES_PAR_ID[themeId as ThemeId];
  const sujet = theme?.sujets.find((x) => x.id === sujetId);
  return theme && sujet ? { theme, sujet } : null;
}

export const PAS_DE_PROPOSITION = 'Pas de proposition sur ce sujet à ce jour.';
