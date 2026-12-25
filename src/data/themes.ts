// Themes, comparison subjects and every candidate's proposal per subject.
// Each text sums up in one sentence a proposal published by the candidate or by their party.
// The document it comes from is listed with the analysis, in analyses/<theme>.ts.
import type { IconName } from '../components/icons/iconData';
import type { CandidatId } from './candidats';

export type ThemeId =
  | 'logement'
  | 'pouvoir-achat'
  | 'sante'
  | 'etudes'
  | 'emploi'
  | 'retraites'
  | 'securite'
  | 'immigration'
  | 'democratie'
  | 'climat'
  | 'numerique'
  | 'europe';

/** Themes are grouped so that the list can grow. No colour per theme: a colour could suggest a party. */
const TITRES_FAMILLES = {
  quotidien: 'Au quotidien',
  travail: 'Études et travail',
  societe: 'Société et démocratie',
  avenir: 'Le monde de demain',
} as const;

export type FamilleId = keyof typeof TITRES_FAMILLES;

export type Sujet = {
  id: string;
  theme: ThemeId;
  titre: string;
  question: string;
  /** One line, shown on the theme page. */
  description: string;
  /** null = no proposal found: see PAS_DE_PROPOSITION. */
  propositions: Record<CandidatId, string | null>;
};

export type Theme = {
  id: ThemeId;
  titre: string;
  icone: IconName;
  famille: FamilleId;
  intro: string;
  sujets: Sujet[];
};

export type Code = 'NA' | 'GA' | 'ND' | 'RG' | 'MLP' | 'JLM' | 'EP' | 'BR' | 'FR' | 'EZ';
export const CODES: Record<Code, CandidatId> = {
  NA: 'nathalie-arthaud',
  GA: 'gabriel-attal',
  ND: 'nicolas-dupont-aignan',
  RG: 'raphael-glucksmann',
  MLP: 'marine-le-pen',
  JLM: 'jean-luc-melenchon',
  EP: 'edouard-philippe',
  BR: 'bruno-retailleau',
  FR: 'fabien-roussel',
  EZ: 'eric-zemmour',
};

/** A candidate left out has no proposal on the subject. */
const s = (theme: ThemeId, id: string, titre: string, question: string, description: string, textes: Partial<Record<Code, string>>): Sujet => ({
  id,
  theme,
  titre,
  question,
  description,
  propositions: Object.fromEntries((Object.keys(CODES) as Code[]).map((c) => [CODES[c], textes[c] ?? null])) as Record<CandidatId, string | null>,
});

export const THEMES: Theme[] = [
  {
    id: 'logement',
    titre: 'Logement',
    icone: 'logement',
    famille: 'quotidien',
    intro: 'Se loger à un prix raisonnable : loyers, logement social, achat et isolation.',
    sujets: [
      s('logement', 'loyers', 'Loyers', 'Que proposent les candidats pour les loyers ?', 'Encadrement, garanties en cas d’impayé et aides au logement.', {
        NA: 'Refuser le gel des APL et leur restriction pour les étrangers.',
        GA: 'Faire de l’État le garant de tous les locataires.',
        ND: 'Créer une garantie contre les loyers impayés, payée par les locataires à hauteur de 1 % du loyer.',
        RG: 'Encadrer les loyers dans les zones très demandées et mieux réguler les locations de type Airbnb.',
        MLP: 'Limiter les aides au logement à 90 % du loyer.',
        JLM: 'Encadrer les loyers partout en France, à la baisse dans les grandes villes.',
        EP: 'Laisser chaque maire décider d’encadrer ou non les loyers.',
        BR: 'Supprimer l’encadrement des loyers.',
        FR: 'Généraliser l’encadrement des loyers à toutes les zones tendues.',
      }),
      s('logement', 'logement-social', 'Logement social', 'Que proposent les candidats pour le logement social ?', 'Combien en construire, où, et à qui les donner en priorité.', {
        NA: 'Réquisitionner tous les logements vacants.',
        GA: 'Permettre à plus de locataires HLM d’acheter leur logement.',
        ND: 'Ne plus construire de HLM classiques dans les communes qui ont déjà plus de la moitié de logements sociaux.',
        RG: 'Construire plus de logements sociaux, avec un fonds pour aider les villes à acheter des terrains.',
        MLP: 'Donner la priorité aux Français pour l’accès au logement social.',
        JLM: 'Construire 200 000 logements publics par an pendant cinq ans.',
        EP: 'Confier aux maires l’attribution des logements sociaux.',
        BR: 'Réserver le logement social d’abord aux personnes qui travaillent et aux familles.',
        FR: 'Construire 200 000 logements publics par an et porter à 30 % la part exigée dans les villes.',
        EZ: 'Réserver le logement social aux Français.',
      }),
      s('logement', 'devenir-proprietaire', 'Devenir propriétaire', 'Que proposent les candidats pour devenir propriétaire ?', 'Prêts, frais d’achat et coups de pouce pour un premier logement.', {
        GA: 'Acheter sa résidence principale en deux temps, avec une banque publique qui finance la moitié.',
        ND: 'Élargir le prêt à taux zéro et recréer un prêt à taux réduit pour les classes moyennes.',
        RG: 'Développer le bail réel solidaire : acheter les murs sans acheter le terrain.',
        MLP: 'Allonger la durée des prêts et assouplir les règles pour emprunter.',
        JLM: 'Limiter à cinq le nombre de logements transmis par héritage, le reste allant au logement social et à l’accession.',
        EP: 'Supprimer les droits de mutation sur le premier achat avant 35 ans.',
        BR: 'Déduire de l’impôt les intérêts du prêt immobilier, plus fortement avec des enfants.',
        FR: 'Construire un million de logements privés en cinq ans, avec des prêts à taux zéro pour les salariés.',
      }),
      s('logement', 'logements-mal-isoles', 'Logements mal isolés', 'Que proposent les candidats pour les logements mal isolés ?', 'Les passoires thermiques, les travaux et l’interdiction de les louer.', {
        GA: 'Voter un plan sur cinq ans pour la rénovation et simplifier le label des artisans.',
        ND: 'Supprimer l’interdiction de louer selon la note énergétique.',
        RG: 'Relancer et simplifier MaPrimeRénov’.',
        MLP: 'Supprimer les obligations liées au DPE et remplacer MaPrimeRénov’ par un prêt à taux zéro.',
        JLM: 'Isoler au moins 700 000 logements par an, sans reste à payer pour les plus modestes.',
        EP: 'Suspendre pendant cinq ans l’interdiction de louer les passoires thermiques.',
        BR: 'Lever les interdictions de louer liées au DPE.',
        FR: 'Donner 20 milliards d’euros par an à l’agence de l’habitat pour rénover les logements.',
      }),
    ],
  },
  {
    id: 'pouvoir-achat',
    titre: 'Pouvoir d’achat',
    icone: 'wallet',
    famille: 'quotidien',
    intro: 'Vivre avec son budget : salaire minimum, énergie, impôts et aides.',
    sujets: [
      s('pouvoir-achat', 'smic-et-bas-salaires', 'SMIC et bas salaires', 'Que proposent les candidats pour le SMIC et les bas salaires ?', 'Le salaire minimum et ce qui reste une fois les cotisations payées.', {
        NA: 'Porter le SMIC à 2 200 € net par mois et indexer les salaires sur les prix.',
        GA: 'Supprimer la CSG sur les 3 000 premiers euros de salaire brut.',
        ND: 'Porter le SMIC à 1 600 € net en baissant les cotisations des salariés.',
        RG: 'Porter le SMIC à 1 600 € net en deux ans.',
        MLP: 'Exonérer de cotisations patronales les hausses de salaire de 10 % jusqu’à trois SMIC.',
        JLM: 'Porter le SMIC à 1 700 € net et indexer les salaires sur les prix.',
        EP: 'Exonérer d’impôt et de cotisations les heures travaillées au-delà de 35 heures.',
        BR: 'Supprimer les cotisations au-delà de 1 623 heures de travail par an.',
        FR: 'Porter le SMIC à 2 200 € brut et indexer tous les salaires sur les prix.',
        EZ: 'Supprimer la CSG sur les revenus du travail.',
      }),
      s('pouvoir-achat', 'factures-d-energie', 'Énergie et carburant', 'Que proposent les candidats pour les factures d’énergie et le carburant ?', 'Le prix de l’électricité, du gaz et des carburants.', {
        NA: 'Faire payer la baisse des prix à la pompe par les compagnies pétrolières.',
        GA: 'Viser un prix de l’électricité d’environ 75 € le mégawattheure.',
        ND: 'Sortir du marché européen de l’électricité pour diviser le prix par deux.',
        RG: 'Tripler le chèque énergie pour les ménages modestes qui ont besoin de leur voiture.',
        MLP: 'Baisser la TVA de 20 % à 5,5 % sur l’énergie et les carburants.',
        JLM: 'Bloquer le prix du carburant à 1,70 € le litre.',
        BR: 'Baisser de 5 % la facture d’électricité en retirant une contribution payée sur chaque facture.',
        FR: 'Baisser de 30 % les tarifs de l’électricité et du gaz.',
        EZ: 'Baisser de 40 centimes les taxes sur chaque litre de carburant.',
      }),
      s('pouvoir-achat', 'impots', 'Impôts et fortunes', 'Que proposent les candidats pour les impôts ?', 'Qui paie quoi : grandes fortunes, héritage et impôt sur le revenu.', {
        NA: 'Confisquer les bénéfices des groupes pétroliers et de l’armement pour les hôpitaux et les écoles.',
        GA: 'Ne pas augmenter les impôts pendant cinq ans.',
        ND: 'Recréer un impôt sur les très grandes fortunes, hors résidence principale.',
        RG: 'Taxer davantage les très gros héritages pour baisser la CSG sur les salaires.',
        MLP: 'Remplacer l’impôt sur la fortune immobilière par un impôt sur la fortune financière.',
        JLM: 'Créer un impôt d’au moins 2 % sur le patrimoine des milliardaires et rétablir l’ISF.',
        EP: 'Ne créer aucun nouvel impôt pendant cinq ans.',
        BR: 'Baisser les droits de succession et faciliter les dons aux enfants.',
        FR: 'Imposer davantage les grandes fortunes et les profits des grandes entreprises.',
        EZ: 'Supprimer les droits de succession et l’impôt sur la fortune.',
      }),
      s('pouvoir-achat', 'aides-sociales', 'RSA et aides sociales', 'Que proposent les candidats pour les aides sociales ?', 'Le montant des aides, leurs conditions et la place du travail.', {
        NA: 'Augmenter les allocations et les indexer sur les prix.',
        GA: 'Créer une aide sociale unique, plafonnée à 75 % du SMIC.',
        ND: 'Limiter les aides d’une personne sans activité à 70 % du SMIC net.',
        RG: 'Garantir un emploi aux chômeurs de longue durée, partout en France.',
        MLP: 'Réserver les aides non contributives aux étrangers qui ont travaillé cinq ans en France.',
        JLM: 'Garantir aux jeunes un revenu d’au moins 1 337 € par mois.',
        BR: 'Remplacer le RSA et la prime d’activité par une aide unique, plafonnée avec les autres à 70 % du SMIC.',
        EZ: 'Réserver les aides sociales non contributives et les allocations familiales aux Français.',
      }),
    ],
  },
  {
    id: 'sante',
    titre: 'Santé',
    icone: 'heart-pulse',
    famille: 'quotidien',
    intro: 'Se soigner et prendre soin de soi : médecins, santé mentale et hôpital.',
    sujets: [
      s('sante', 'trouver-un-medecin', 'Trouver un médecin', 'Que proposent les candidats pour trouver un médecin ?', 'Les déserts médicaux, l’installation et la formation des médecins.', {
        GA: 'Former 20 000 médecins, sans leur imposer un lieu d’installation.',
        ND: 'Donner une bourse aux étudiants en médecine qui s’installent dans une zone sans médecin.',
        RG: 'Ouvrir des maisons de santé et des centres pour les petites urgences.',
        MLP: 'Supprimer la limite du nombre d’étudiants en médecine.',
        JLM: 'Réguler l’installation des médecins et recruter des médecins publics.',
        EP: 'Demander à chaque médecin une semaine par an dans une zone qui manque de soignants.',
        BR: 'Encourager l’installation là où il manque des médecins et soutenir les maisons de santé.',
        EZ: 'Recruter 1 000 médecins salariés par l’État dans les déserts médicaux.',
      }),
      s('sante', 'sante-mentale', 'Santé mentale', 'Que proposent les candidats pour la santé mentale ?', 'Le repérage, les psychologues et le suivi des jeunes.', {
        GA: 'Offrir deux bilans de santé mentale à chaque enfant avant 18 ans.',
        ND: 'Faire de la santé mentale et de la pédopsychiatrie une priorité.',
        RG: 'Faire de la santé mentale des jeunes une priorité nationale, avec un dépistage précoce.',
        JLM: 'Rembourser les séances de psychothérapie avant 26 ans.',
        EP: 'Faire un bilan de santé mentale à l’école à 6 et 12 ans.',
        FR: 'Avoir un médecin scolaire pour 3 000 élèves au collège et au lycée.',
      }),
      s('sante', 'hopital', 'Hôpital', 'Que proposent les candidats pour l’hôpital ?', 'Les lits, les soignants et la façon de financer l’hôpital.', {
        NA: 'Embaucher massivement dans les hôpitaux et les Ehpad.',
        ND: 'Garantir un hôpital à moins de 45 minutes de chaque Français.',
        RG: 'Ne plus financer l’hôpital selon le nombre d’actes, mais avec un budget sur plusieurs années.',
        MLP: 'Supprimer les agences régionales de santé et limiter à 10 % les postes administratifs.',
        JLM: 'Créer au moins 10 000 postes de soignants et donner 3 milliards d’euros de plus à l’hôpital.',
        EP: 'Moderniser les hôpitaux qui ne sont pas universitaires et y attirer des internes.',
        FR: 'Rembourser à 100 % les soins par la Sécurité sociale, sans mutuelle.',
        EZ: 'Recruter 40 000 personnels hospitaliers.',
      }),
    ],
  },
  {
    id: 'etudes',
    titre: 'École et études',
    icone: 'graduation-cap',
    famille: 'travail',
    intro: 'Apprendre et se former : collège, lycée, professeurs, Parcoursup et argent des étudiants.',
    sujets: [
      s('etudes', 'argent-des-etudiants', 'Argent des étudiants', 'Que proposent les candidats pour les revenus des étudiants ?', 'Bourses, allocation d’autonomie, jobs et coût de la vie étudiante.', {
        GA: 'Construire de nouvelles résidences universitaires pour les étudiants et les jeunes actifs.',
        ND: 'Supprimer les cotisations sur les emplois étudiants et tenir compte des résultats pour les bourses.',
        RG: 'Créer un capital formation, à utiliser à tout moment de la vie.',
        JLM: 'Donner aux jeunes un revenu d’autonomie jusqu’à 1 337 € par mois.',
        BR: 'Augmenter les frais d’inscription à l’université.',
        FR: 'Garantir à chaque jeune une allocation d’autonomie pendant ses études.',
      }),
      s('etudes', 'parcoursup', 'Parcoursup', 'Que proposent les candidats pour Parcoursup ?', 'L’entrée dans le supérieur, la sélection et les critères.', {
        GA: 'Garder Parcoursup et en faire un outil d’accompagnement.',
        ND: 'Réformer Parcoursup pour le rendre équitable et transparent.',
        RG: 'Repenser Parcoursup avec les parents, les étudiants et les universités.',
        MLP: 'Rendre publics les critères de sélection de chaque formation.',
        JLM: 'Supprimer Parcoursup et créer 250 000 places à l’université.',
        EP: 'Laisser chaque université choisir sa façon de sélectionner.',
        BR: 'Remplacer Parcoursup par une plateforme fondée sur les résultats et le mérite.',
        FR: 'Supprimer Parcoursup et garantir une place à chaque bachelier.',
        EZ: 'Lier l’entrée à l’université au niveau, avec un bac plus exigeant.',
      }),
      s('etudes', 'enseignants', 'Professeurs', 'Que proposent les candidats pour les professeurs ?', 'Le salaire, le recrutement et le remplacement des professeurs.', {
        NA: 'Prendre sur les profits du grand patronat pour recruter des enseignants.',
        GA: 'Augmenter les professeurs de 200 € net par mois, et jusqu’à 500 € en milieu de carrière.',
        ND: 'Augmenter de 15 % en quatre ans le salaire net des professeurs.',
        RG: 'Voter un plan de cinq ans : salaires des professeurs, classes moins chargées et bâtiments rénovés.',
        MLP: 'Revaloriser le métier d’enseignant et réduire les tâches administratives.',
        JLM: 'Créer 10 000 postes dans l’Éducation nationale dès 2027.',
        EP: 'Augmenter de 20 % en cinq ans la rémunération moyenne des enseignants.',
        BR: 'Augmenter les professeurs de 135 € à 300 € net par mois.',
        FR: 'Recruter 90 000 enseignants en cinq ans.',
        EZ: 'Laisser les chefs d’établissement choisir leurs professeurs.',
      }),
      s('etudes', 'college-et-lycee', 'Collège et lycée', 'Que proposent les candidats pour le collège et le lycée ?', 'Le niveau, les examens, l’orientation et l’organisation des classes.', {
        GA: 'Rétablir un certificat d’études avant la sixième et exiger le brevet pour entrer au lycée.',
        ND: 'Rétablir les filières S, ES et L au lycée, avec des classes de niveau.',
        RG: 'Inclure les écoles privées sous contrat dans la carte scolaire.',
        MLP: 'Faire du brevet un examen d’orientation après la troisième.',
        JLM: 'Rendre l’école obligatoire jusqu’à 18 ans, et vraiment gratuite.',
        EP: 'Donner plus de liberté aux chefs d’établissement sur les horaires et les méthodes.',
        BR: 'Créer un examen d’entrée en sixième et des groupes de niveau au collège.',
        FR: 'Rétablir les filières au lycée, avec 32 heures de cours par semaine.',
        EZ: 'Mettre fin au collège unique, avec des examens en sixième et en seconde.',
      }),
    ],
  },
  {
    id: 'emploi',
    titre: 'Emploi',
    icone: 'briefcase',
    famille: 'travail',
    intro: 'Entrer et rester dans la vie active : premier emploi, temps de travail et chômage.',
    sujets: [
      s('emploi', 'jeunes-et-premier-emploi', 'Jeunes et premier emploi', 'Que proposent les candidats pour les jeunes et le premier emploi ?', 'L’apprentissage, le lycée professionnel et les premiers contrats.', {
        GA: 'Signer un contrat entre chaque lycéen professionnel et une entreprise dès la première.',
        ND: 'Créer un parcours de la deuxième chance pour les jeunes sans qualification.',
        MLP: 'Ne pas faire payer d’impôt sur le revenu aux jeunes actifs jusqu’à 30 ans.',
        JLM: 'Limiter les contrats précaires à 10 % des effectifs dans les PME et 5 % dans les grandes entreprises.',
        EP: 'Former 100 000 ingénieurs par an, contre 40 000 aujourd’hui.',
        BR: 'Confier le lycée professionnel aux régions et ouvrir l’apprentissage dès 14 ans.',
        FR: 'Garantir à chaque jeune un emploi, une formation ou une allocation pendant ses études.',
        EZ: 'Orienter vers le CAP dès la quatrième les élèves plus à l’aise en pratique.',
      }),
      s('emploi', 'temps-de-travail', 'Temps de travail', 'Que proposent les candidats pour le temps de travail ?', 'Les 35 heures, les heures supplémentaires et les congés.', {
        NA: 'Baisser le temps et la charge de travail de tous, sans baisse de salaire.',
        GA: 'Supprimer la limite légale d’heures supplémentaires et encourager la semaine de quatre jours.',
        ND: 'Supprimer l’impôt et les cotisations salariales sur les heures supplémentaires, jusqu’à 100 heures par an.',
        JLM: 'Revenir à de vraies 35 heures, et à 32 heures pour les métiers pénibles, avec une sixième semaine de congés.',
        EP: 'Laisser chaque entreprise fixer la durée du travail par accord.',
        BR: 'Laisser l’accord d’entreprise primer sur le Code du travail, sauf 50 principes de base.',
        FR: 'Lancer une nouvelle étape de réduction du temps de travail.',
      }),
      s('emploi', 'assurance-chomage', 'Chômage et licenciements', 'Que proposent les candidats pour le chômage et les licenciements ?', 'La durée d’indemnisation, les conditions et la protection de l’emploi.', {
        NA: 'Interdire les licenciements, sous peine de réquisition de l’entreprise.',
        GA: 'Reprendre la réforme du chômage de 2024.',
        RG: 'Abroger la réforme de l’assurance chômage.',
        MLP: 'Obliger à se présenter chaque mois à France Travail pour toucher le chômage.',
        JLM: 'Annuler les réformes du chômage depuis 2017 et indemniser dès le premier jour.',
        EP: 'Limiter l’indemnisation à douze mois avant 50 ans.',
        BR: 'Arrêter l’indemnisation après trois refus d’une offre raisonnable et limiter celle des ruptures conventionnelles.',
        FR: 'Suspendre les licenciements et aider les salariés à reprendre leur entreprise.',
      }),
    ],
  },
  {
    id: 'retraites',
    titre: 'Retraites',
    icone: 'timer',
    famille: 'travail',
    intro: 'Le système que tu finances et dont tu profiteras plus tard : âge, montant et financement.',
    sujets: [
      s('retraites', 'age-de-depart', 'Âge de départ', 'Que proposent les candidats pour l’âge de départ à la retraite ?', 'L’âge légal et le nombre d’années de cotisation demandées.', {
        NA: 'Refuser tout nouveau recul de l’âge de départ.',
        GA: 'Supprimer l’âge légal et ne garder qu’une durée de cotisation.',
        ND: 'Garder l’âge et la durée de cotisation actuels.',
        RG: 'Annuler la réforme de 2023 et revenir à 62 ans.',
        MLP: 'Partir entre 60 et 62 ans selon l’âge du premier emploi.',
        JLM: 'Revenir à la retraite à 60 ans avec 40 ans de cotisation.',
        EP: 'Porter progressivement l’âge à 65 ans, avec 45 ans de cotisation.',
        BR: 'Fixer un âge minimum à 63 ans et le taux plein à 65 ans.',
        FR: 'Revenir à la retraite à 60 ans à taux plein.',
        EZ: 'Reculer l’âge de départ, sans âge précisé.',
      }),
      s('retraites', 'montant-des-pensions', 'Montant des pensions', 'Que proposent les candidats pour le montant des pensions ?', 'Le calcul des pensions, les minimums et leur hausse chaque année.', {
        NA: 'Augmenter les pensions et les indexer sur la hausse des prix.',
        GA: 'Créer un compte individuel où chaque euro cotisé donne les mêmes droits.',
        ND: 'Garder les pensions indexées sur la hausse des prix.',
        MLP: 'Indexer les pensions sur la hausse des prix.',
        JLM: 'Garantir au moins le SMIC après une carrière complète.',
        EP: 'Demander un effort plus important aux retraités pour financer le système social.',
        BR: 'Permettre de travailler après l’âge légal avec moins de cotisations.',
        FR: 'Verser une pension égale à 75 % du salaire, jamais sous le SMIC.',
      }),
      s('retraites', 'financement-des-retraites', 'Financement des retraites', 'Que proposent les candidats pour financer les retraites ?', 'Qui paie : cotisations, épargne ou économies.', {
        GA: 'Verser 1 000 € sur un plan d’épargne retraite à chaque naissance.',
        ND: 'Placer 10 000 € pour chaque nouveau-né, bloqués jusqu’à la retraite.',
        RG: 'Augmenter le nombre de personnes qui cotisent : seniors, jeunes et immigration de travail.',
        MLP: 'Ajouter une part d’épargne individuelle et collective.',
        JLM: 'Augmenter la cotisation retraite de 0,25 point par an et faire cotiser les dividendes.',
        EP: 'Créer une épargne retraite pour tous, avec 500 € de l’État au premier emploi.',
        BR: 'Faire venir 25 à 30 % de la retraite des jeunes d’une épargne placée.',
        FR: 'Refuser l’épargne retraite privée et faire cotiser les revenus financiers des entreprises.',
        EZ: 'Introduire une part d’épargne dans le système actuel.',
      }),
    ],
  },
  {
    id: 'securite',
    titre: 'Sécurité',
    icone: 'shield',
    famille: 'societe',
    intro: 'Être protégé et obtenir justice : police, peines, mineurs et violences.',
    sujets: [
      s('securite', 'police-du-quotidien', 'Police du quotidien', 'Que proposent les candidats pour la police du quotidien ?', 'La présence sur le terrain, les contrôles et le lien avec les habitants.', {
        GA: 'Rendre obligatoire une police municipale armée dans les villes de plus de 10 000 habitants.',
        ND: 'Recruter 10 000 policiers et gendarmes en cinq ans.',
        RG: 'Recréer une police de proximité et donner un reçu après chaque contrôle d’identité.',
        MLP: 'Présumer que policiers et gendarmes agissent en légitime défense quand ils tirent.',
        JLM: 'Rétablir une police de proximité et supprimer les BAC et les BRAV-M.',
        EP: 'Donner aux maires le pouvoir de punir les petites infractions.',
        BR: 'Créer un état d’urgence contre les trafics, pour boucler certains quartiers.',
        FR: 'Recentrer la police sur la proximité, avec une institution indépendante pour les abus.',
      }),
      s('securite', 'peines-et-prisons', 'Peines et prisons', 'Que proposent les candidats pour les peines et les prisons ?', 'Les places de prison, les peines minimales et les alternatives.', {
        GA: 'Supprimer le juge qui aménage les peines et construire des prisons.',
        ND: 'Construire 40 000 places de prison et recruter 20 000 surveillants.',
        RG: 'Adapter les peines et développer les travaux d’intérêt général.',
        MLP: 'Rétablir des peines minimales et construire 30 000 places de prison.',
        JLM: 'Limiter les entrées en prison quand il n’y a plus de place.',
        EP: 'Prononcer de courtes peines de prison dès la première infraction.',
        BR: 'Rendre les peines minimales obligatoires, avec une charte dans la Constitution.',
        FR: 'Développer les alternatives à la prison pour les personnes les moins dangereuses.',
        EZ: 'Construire 100 000 places de prison en 24 mois.',
      }),
      s('securite', 'justice-des-mineurs', 'Justice des mineurs', 'Que proposent les candidats pour la justice des mineurs ?', 'Les règles entre 13 et 18 ans et la responsabilité des parents.', {
        GA: 'Juger les mineurs en comparution immédiate et limiter l’excuse de minorité.',
        ND: 'Supprimer les règles spéciales sur l’enfance délinquante.',
        MLP: 'Abaisser la majorité pénale à 16 ans.',
        EP: 'Créer une amende pour les parents d’élèves harceleurs ou absents.',
        BR: 'Permettre de réduire les aides des parents d’élèves violents ou absents.',
        EZ: 'Supprimer l’excuse de minorité et le Code de la justice des mineurs.',
      }),
      s('securite', 'violences-sexuelles-et-conjugales', 'Violences sexuelles et conjugales', 'Que proposent les candidats contre les violences sexuelles et conjugales ?', 'La plainte, la protection des victimes et le jugement des auteurs.', {
        GA: 'Créer un parquet national contre les violences sexuelles sur les enfants.',
        ND: 'Créer des tribunaux spécialisés dans les violences conjugales, avec un jugement en quinze jours.',
        RG: 'Lancer un plan d’un milliard d’euros contre les violences sexistes et sexuelles.',
        JLM: 'Porter à 3 milliards d’euros le budget contre les violences sexistes et sexuelles.',
        EP: 'Supprimer la limite de temps pour juger les crimes commis sur des mineurs.',
        BR: 'Contrôler tous les adultes qui travaillent avec des enfants.',
      }),
    ],
  },
  {
    id: 'immigration',
    titre: 'Immigration',
    icone: 'map',
    famille: 'societe',
    intro: 'Venir, travailler et vivre en France : titres de séjour, régularisation, nationalité et aides.',
    sujets: [
      s('immigration', 'entree-et-sejour', 'Entrée et séjour', 'Que proposent les candidats pour l’entrée et le séjour en France ?', 'Les visas, les titres de séjour, l’asile et les frontières.', {
        NA: 'Donner à chacun la liberté de circuler et de s’installer.',
        GA: 'Faire voter des quotas par le Parlement tous les deux ans et choisir avec un système de points.',
        ND: 'Rétablir les contrôles aux frontières en sortant de l’espace Schengen.',
        RG: 'Organiser une convention citoyenne et abroger la loi immigration de 2024.',
        MLP: 'Organiser un référendum pour créer une priorité nationale.',
        JLM: 'Faire de la carte de séjour de dix ans la règle.',
        EP: 'Diviser l’immigration par deux en cinq ans.',
        BR: 'Soumettre à référendum une loi pour réduire fortement l’immigration.',
        FR: 'Garder le droit d’asile et refuser les centres de rétention hors de France.',
        EZ: 'Arrêter l’immigration légale, dont l’asile, les études et le regroupement familial.',
      }),
      s('immigration', 'travail-et-regularisation', 'Travail et régularisation', 'Que proposent les candidats pour les travailleurs étrangers ?', 'Le droit de travailler et la situation des personnes sans papiers.', {
        NA: 'Régulariser toutes les personnes sans papiers.',
        GA: 'Donner la priorité à l’immigration de travail dans la Constitution.',
        ND: 'Interdire toute régularisation des personnes entrées sans autorisation.',
        RG: 'Régulariser les travailleurs sans papiers.',
        MLP: 'Faire payer 1 000 € par an pour l’embauche d’un salarié venu de l’extérieur de l’Europe.',
        JLM: 'Régulariser les travailleurs, les étudiants et les parents d’élèves.',
        EP: 'Choisir l’immigration de travail avec des quotas.',
        BR: 'Interdire les régularisations automatiques.',
        FR: 'Régulariser les travailleurs sans papiers et les familles d’élèves.',
        EZ: 'Renvoyer les étrangers en situation irrégulière, et ceux au chômage depuis un an même avec un titre de séjour.',
      }),
      s('immigration', 'nationalite', 'Nationalité', 'Que proposent les candidats pour la nationalité française ?', 'Devenir français : naissance en France, démarches et conditions.', {
        GA: 'Garder le droit du sol dans l’Hexagone.',
        ND: 'Supprimer le droit du sol par référendum.',
        MLP: 'Supprimer le droit du sol.',
        JLM: 'Donner le droit du sol complet à tous les enfants nés en France.',
        EP: 'Garder le droit du sol, mais avec une démarche pour devenir français.',
        BR: 'Supprimer le droit du sol et les naturalisations automatiques.',
        FR: 'Garder le droit du sol.',
      }),
      s('immigration', 'aides-aux-etrangers', 'Aides et soins des étrangers', 'Que proposent les candidats pour les aides et les soins des étrangers ?', 'L’accès aux aides sociales et l’aide médicale d’État (AME).', {
        NA: 'Refuser toute préférence nationale pour les aides et le logement.',
        GA: 'Arrêter les aides sociales dès qu’un titre de séjour expire.',
        ND: 'Supprimer l’aide médicale d’État et les aides non contributives aux étrangers.',
        MLP: 'Réserver les aides de solidarité aux étrangers qui ont travaillé cinq ans à temps plein en France.',
        JLM: 'Garantir l’accès à l’aide médicale d’État.',
        EP: 'Aligner les aides versées aux étrangers sur la moyenne européenne.',
        BR: 'Demander cinq ans de résidence légale et d’activité avant de toucher les aides non contributives.',
        EZ: 'Réserver les aides sociales aux Français et supprimer l’aide médicale d’État.',
      }),
    ],
  },
  {
    id: 'democratie',
    titre: 'Démocratie',
    icone: 'landmark',
    famille: 'societe',
    intro: 'Peser sur les décisions : référendums, institutions et service national.',
    sujets: [
      s('democratie', 'referendum', 'Référendum', 'Que proposent les candidats pour le référendum ?', 'Quand et comment les citoyens décident directement.', {
        GA: 'Organiser chaque année une journée de référendums.',
        ND: 'Créer un référendum d’initiative citoyenne à partir d’un million de signatures.',
        RG: 'Permettre aux citoyens de déclencher des référendums, dans leur ville et au niveau national.',
        MLP: 'Inscrire le référendum d’initiative citoyenne dans la Constitution.',
        JLM: 'Créer un référendum d’initiative citoyenne qui permet aussi de révoquer un élu.',
        EP: 'Faire voter par référendum une règle qui limite les déficits publics.',
        BR: 'Permettre un référendum sur toutes les lois et diviser par deux le seuil du référendum partagé.',
        FR: 'Créer un référendum d’initiative citoyenne encadré et des conventions citoyennes.',
        EZ: 'Organiser un référendum sur l’immigration.',
      }),
      s('democratie', 'changer-les-institutions', 'Institutions et façon de voter', 'Que proposent les candidats pour les institutions ?', 'Le Parlement, la façon d’élire les députés et la Constitution.', {
        NA: 'Remplacer l’État actuel par un contrôle de l’économie par les travailleurs.',
        GA: 'Passer à 350 députés et 200 sénateurs.',
        ND: 'Réduire le nombre d’élus, supprimer les régions et reconnaître le vote blanc.',
        RG: 'Élire les députés à la proportionnelle.',
        MLP: 'Élire les députés à la proportionnelle par département.',
        JLM: 'Réunir une assemblée de citoyens élus pour écrire une nouvelle Constitution.',
        EP: 'Dissoudre l’Assemblée, puis faire passer une vingtaine d’ordonnances dès juillet 2027.',
        BR: 'Permettre au peuple ou au Congrès de passer outre une décision du Conseil constitutionnel.',
        FR: 'Donner plus de pouvoir au Parlement, élu à la proportionnelle.',
      }),
      s('democratie', 'service-national', 'Service national', 'Que proposent les candidats pour un service national ?', 'Un temps obligatoire ou volontaire pour les jeunes, civil ou militaire.', {
        NA: 'S’opposer au retour d’un service militaire, même volontaire.',
        GA: 'Rendre obligatoire un mois d’engagement civique avant 25 ans.',
        ND: 'Créer un service national obligatoire de trois mois.',
        RG: 'Créer un service civique obligatoire de dix mois.',
        JLM: 'Créer une conscription citoyenne de neuf mois, payée au SMIC.',
        EP: 'Rétablir un service national obligatoire, militaire ou civil au choix.',
      }),
    ],
  },
  {
    id: 'climat',
    titre: 'Climat',
    icone: 'leaf',
    famille: 'avenir',
    intro: 'Réduire les émissions et s’adapter : énergie, transports, canicules et agriculture.',
    sujets: [
      s('climat', 'nucleaire-et-renouvelables', 'Nucléaire et renouvelables', 'Que proposent les candidats pour produire l’électricité ?', 'La place du nucléaire, de l’éolien et du solaire dans les années à venir.', {
        NA: 'Ne pas s’opposer au nucléaire, mais à la recherche du profit dans sa gestion.',
        GA: 'Construire 14 réacteurs nucléaires et accélérer les renouvelables.',
        ND: 'Accélérer la construction de réacteurs, grands et petits.',
        RG: 'Garder le nucléaire et construire de nouveaux réacteurs dans les délais.',
        MLP: 'Relancer le nucléaire et arrêter l’éolien.',
        JLM: 'Sortir du nucléaire et passer à 100 % d’énergies renouvelables en 2050.',
        EP: 'Construire 14 réacteurs nucléaires et développer les renouvelables.',
        BR: 'Relancer le nucléaire et arrêter les aides aux nouvelles éoliennes et aux panneaux solaires.',
        FR: 'Doubler la production d’électricité d’ici 2050, avec du nucléaire et des renouvelables.',
        EZ: 'Construire six réacteurs d’ici 2035 et quatorze d’ici 2045.',
      }),
      s('climat', 'transports', 'Transports', 'Que proposent les candidats pour les transports ?', 'Le train, les transports en commun et la voiture au quotidien.', {
        GA: 'Laisser chaque ville créer une zone interdite aux voitures les plus polluantes.',
        ND: 'Supprimer les zones à faibles émissions et garder la vente de voitures à essence après 2035.',
        RG: 'Créer un « Ticket climat » : un seul billet à prix fixe dans toute la France, d’abord pour les jeunes.',
        MLP: 'Supprimer les zones à faibles émissions.',
        JLM: 'Renationaliser la SNCF et les autoroutes, et rouvrir des petites lignes.',
        EP: 'Donner la même aide pour une voiture électrique d’occasion que pour une neuve.',
        FR: 'Baisser de 30 % le prix des billets de train.',
        EZ: 'Refuser la nouvelle taxe carbone européenne sur les carburants, prévue en 2028.',
      }),
      s('climat', 'canicules-et-climat', 'Canicules et climat', 'Que proposent les candidats face aux canicules et au climat ?', 'S’adapter à la chaleur, aux incendies et réduire les émissions.', {
        NA: 'Faire payer les dégâts du climat par les grandes entreprises, surtout pétrolières.',
        GA: 'Faciliter l’installation de la climatisation et rafraîchir les écoles et les Ehpad.',
        RG: 'Investir 200 milliards d’euros publics en cinq ans dans la transition écologique.',
        MLP: 'Climatiser les écoles, les hôpitaux et les Ehpad en cinq ans.',
        JLM: 'Investir tout de suite 10 milliards d’euros pour s’adapter au climat.',
        EP: 'Climatiser les lieux qui accueillent des personnes fragiles et planter des arbres en ville.',
        BR: 'Renforcer la prévention des incendies et la sécurité civile.',
        FR: 'Recruter 21 000 pompiers professionnels.',
      }),
      s('climat', 'agriculture', 'Agriculture', 'Que proposent les candidats pour l’agriculture ?', 'Les pesticides, l’eau, les importations et le revenu des agriculteurs.', {
        NA: 'Refuser les méga-bassines et le retour de pesticides interdits.',
        GA: 'Interdire d’acheter aux agriculteurs en dessous de leurs coûts de production.',
        ND: 'Sortir de la politique agricole commune et créer des aides françaises.',
        RG: 'Garantir des prix planchers et imposer nos normes aux produits importés.',
        MLP: 'Bloquer la vente de produits importés qui ne respectent pas nos normes.',
        JLM: 'Interdire le glyphosate et les néonicotinoïdes, y compris dans les produits importés.',
        EP: 'Ne pas imposer aux agriculteurs de règles plus strictes que celles de l’Europe.',
        BR: 'Réautoriser certains pesticides permis ailleurs en Europe, dont l’acétamipride.',
        FR: 'Interdire d’importer ce qu’il est interdit de produire en France.',
        EZ: 'Rejeter l’accord avec le Mercosur et revenir aux seules normes européennes.',
      }),
    ],
  },
  {
    id: 'numerique',
    titre: 'Numérique',
    icone: 'smartphone',
    famille: 'avenir',
    intro: 'Internet et les outils du quotidien : intelligence artificielle, réseaux sociaux et données.',
    sujets: [
      s('numerique', 'intelligence-artificielle', 'Intelligence artificielle', 'Que proposent les candidats pour l’intelligence artificielle ?', 'Les règles, les effets sur le travail et la formation.', {
        NA: 'Réduire les horaires quand l’IA fait une partie du travail, sans licencier.',
        GA: 'Former 20 millions de salariés à l’IA en trois ans.',
        ND: 'Créer un fonds public pour financer l’IA française.',
        RG: 'Négocier un traité international sur l’IA.',
        MLP: 'Supprimer une partie de la loi européenne sur l’IA et proposer une charte mondiale.',
        JLM: 'Interdire certains usages de l’IA, comme la reconnaissance faciale.',
        EP: 'Créer un droit à la reconversion pour les métiers menacés par l’IA.',
        BR: 'Créer « Marianne », un assistant numérique pour toutes les démarches.',
        FR: 'Empêcher que des algorithmes surveillent et dirigent les salariés.',
        EZ: 'Former à l’IA dès l’école.',
      }),
      s('numerique', 'reseaux-sociaux', 'Réseaux sociaux et écrans', 'Que proposent les candidats pour les réseaux sociaux et les écrans ?', 'L’âge d’accès, le téléphone à l’école et les règles des plateformes.', {
        GA: 'Demander aux Français, par référendum, d’interdire les réseaux sociaux avant 15 ans.',
        ND: 'Ne plus appliquer la loi européenne sur les plateformes, le DSA.',
        RG: 'Interdire les réseaux sociaux avant 15 ans et bannir TikTok.',
        JLM: 'Refuser l’interdiction des réseaux sociaux avant 15 ans.',
        EP: 'Réécrire la loi qui interdit les réseaux sociaux avant 15 ans.',
        BR: 'Interdire le téléphone jusqu’à la fin du lycée et les écrans à l’école primaire.',
        EZ: 'Refuser l’interdiction des réseaux sociaux avant 15 ans.',
      }),
      s('numerique', 'souverainete-numerique', 'Plateformes et données', 'Que proposent les candidats pour les plateformes et les données ?', 'Les géants du web, l’hébergement des données et les algorithmes.', {
        GA: 'Obliger les plateformes à ouvrir leurs algorithmes aux chercheurs.',
        ND: 'Donner la priorité aux entreprises françaises dans les achats publics numériques.',
        RG: 'Ne plus dépendre des géants américains du numérique en cinq ans.',
        MLP: 'Créer un hébergement européen pour les données sensibles.',
        JLM: 'Construire un hébergement public et garder en France les données des services publics.',
        EP: 'Favoriser les technologies européennes dans les achats publics.',
        BR: 'Déplacer les données sensibles vers un hébergement français ou européen.',
        FR: 'Créer un service public du numérique avec des logiciels libres.',
      }),
    ],
  },
  {
    id: 'europe',
    titre: 'Europe',
    icone: 'globe',
    famille: 'avenir',
    intro: 'La place de la France en Europe : Union, défense et guerre en Ukraine.',
    sujets: [
      s('europe', 'union-europeenne', 'Union européenne', 'Que proposent les candidats pour l’Union européenne ?', 'Ce qui se décide à Bruxelles et ce qui se décide en France.', {
        NA: 'Refuser la sortie de l’Union et construire une Europe dirigée par les travailleurs.',
        GA: 'Créer des « États-Unis d’Europe » avec les pays volontaires.',
        ND: 'Organiser un référendum sur la sortie de l’Union européenne.',
        RG: 'Décider à la majorité des pays, et non plus à l’unanimité.',
        MLP: 'Rester dans l’Union, mais faire passer la Constitution française avant le droit européen.',
        JLM: 'Renégocier les traités européens, puis demander l’avis des Français par référendum.',
        EP: 'Supprimer les règles nationales qui freinent le commerce entre pays européens.',
        BR: 'Limiter la priorité du droit européen sur les lois françaises.',
        FR: 'Remettre en cause les règles européennes sur la concurrence et les budgets.',
        EZ: 'Protéger le marché européen avec des droits de douane.',
      }),
      s('europe', 'defense', 'Défense', 'Que proposent les candidats pour la défense ?', 'Le budget de l’armée, l’OTAN et l’Europe de la défense.', {
        NA: 'Refuser la hausse du budget militaire.',
        GA: 'Diviser par deux la dépendance aux équipements non européens.',
        ND: 'Quitter le commandement intégré de l’OTAN.',
        RG: 'Proposer d’étendre la protection nucléaire française aux pays de l’Union.',
        MLP: 'Quitter le commandement intégré de l’OTAN, une fois la guerre en Ukraine finie.',
        JLM: 'Quitter l’OTAN par étapes.',
        EP: 'Passer de 45 000 à 250 000 réservistes.',
        BR: 'Porter le budget de la défense à 100 milliards d’euros en 2032.',
        FR: 'Sortir immédiatement de l’OTAN.',
      }),
      s('europe', 'ukraine', 'Guerre en Ukraine', 'Que proposent les candidats pour la guerre en Ukraine ?', 'L’aide à l’Ukraine, les sanctions et les négociations de paix.', {
        GA: 'Continuer d’aider l’Ukraine avec l’argent russe bloqué en Europe.',
        ND: 'Arrêter les aides à l’Ukraine et proposer un plan de paix.',
        RG: 'Augmenter l’aide militaire à l’Ukraine, payée par l’argent russe bloqué en Europe.',
        MLP: 'Arrêter l’aide financière à l’Ukraine, mais continuer à former et équiper ses soldats.',
        JLM: 'Obtenir un cessez-le-feu, le retrait des troupes russes et des négociations.',
        EP: 'Envoyer des troupes européennes après la paix et faire entrer l’Ukraine dans l’OTAN.',
        BR: 'Refuser l’entrée de l’Ukraine dans le marché agricole européen.',
        FR: 'Obtenir un cessez-le-feu rapide.',
      }),
    ],
  },
];

export const descriptionSujet = (sujet: Sujet) => sujet.description;
export const nbPropositions = (sujet: Sujet) => Object.values(sujet.propositions).filter(Boolean).length;

/** Themes by family, for the lists that show all of them. */
export const FAMILLES = (Object.keys(TITRES_FAMILLES) as FamilleId[]).map((id) => ({
  id,
  titre: TITRES_FAMILLES[id],
  themes: THEMES.filter((t) => t.famille === id),
}));

export const nbSujets = (theme: Theme) => `${theme.sujets.length} sujet${theme.sujets.length > 1 ? 's' : ''}`;

export const THEMES_PAR_ID = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<ThemeId, Theme>;

export function trouverSujet(themeId: string, sujetId: string): { theme: Theme; sujet: Sujet } | null {
  const theme = THEMES_PAR_ID[themeId as ThemeId];
  const sujet = theme?.sujets.find((x) => x.id === sujetId);
  return theme && sujet ? { theme, sujet } : null;
}

/** We only claim that we found nothing: a programme can change until the vote. */
export const PAS_DE_PROPOSITION = 'Nous n’avons pas trouvé de proposition sur ce sujet.';
export const MISE_A_JOUR = '25 décembre 2026';
