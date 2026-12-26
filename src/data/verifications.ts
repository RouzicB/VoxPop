// Fact checks: a claim seen on social networks or in a debate, a verdict, and at least two official sources.
export type Verdict = 'faux' | 'imprecis' | 'plutot-vrai' | 'vrai';

export const VERDICTS: Record<Verdict, { label: string; icone: 'circle-x' | 'circle-alert' | 'circle-check' }> = {
  faux: { label: 'Faux', icone: 'circle-x' },
  imprecis: { label: 'Imprécis', icone: 'circle-alert' },
  'plutot-vrai': { label: 'Plutôt vrai', icone: 'circle-check' },
  vrai: { label: 'Vrai', icone: 'circle-check' },
};

export type Source = { nom: string; domaine: string; url: string; icone: 'scroll-text' | 'landmark' | 'chart-no-axes-column' | 'file-text' };

export type Verification = {
  id: string;
  citation: string;
  verdict: Verdict;
  date: string; // "18 oct."
  dateLongue: string; // "18 octobre"
  ilYa: string;
  court: string; // the answer in one sentence, for the lists
  vrai: string;
  origine: string;
  sources: Source[];
  debat?: { replay: string; heure: string; label: string };
};

const CODE_ELECTORAL: Source = { nom: 'Code électoral', domaine: 'legifrance.gouv.fr', url: 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006070239', icone: 'scroll-text' };
const CONSEIL: Source = { nom: 'Conseil constitutionnel', domaine: 'conseil-constitutionnel.fr', url: 'https://www.conseil-constitutionnel.fr', icone: 'landmark' };
const INSEE: Source = { nom: 'Insee', domaine: 'insee.fr', url: 'https://www.insee.fr', icone: 'chart-no-axes-column' };
const DARES: Source = { nom: 'Dares, ministère du Travail', domaine: 'dares.travail-emploi.gouv.fr', url: 'https://dares.travail-emploi.gouv.fr', icone: 'chart-no-axes-column' };
const OLAP: Source = { nom: 'Observatoire des loyers (OLAP)', domaine: 'observatoires-des-loyers.org', url: 'https://www.observatoires-des-loyers.org', icone: 'file-text' };
const MINT: Source = { nom: 'Ministère de l’Intérieur', domaine: 'interieur.gouv.fr', url: 'https://www.interieur.gouv.fr', icone: 'landmark' };

/** Most recent first. */
export const VERIFICATIONS: Verification[] = [
  {
    id: 'chomage-jeunes',
    citation: '« Le chômage des jeunes a doublé en 5 ans »',
    verdict: 'imprecis', date: '23 oct.', dateLongue: '23 octobre', ilYa: 'en direct',
    court: 'Il a connu des hausses et des baisses, mais il n’a pas doublé.',
    vrai: 'Les chiffres officiels varient selon la période et l’indicateur choisis. Sur les cinq dernières années, le taux de chômage des 15-24 ans a connu des hausses et des baisses, mais il n’a pas doublé.',
    origine: 'Une phrase prononcée pendant le débat Emploi des jeunes, vérifiée en direct par l’équipe.',
    sources: [INSEE, DARES],
  },
  {
    id: 'vote-blanc',
    citation: '« Le vote blanc annule l’élection »',
    verdict: 'faux', date: '18 oct.', dateLongue: '18 octobre', ilYa: 'il y a 2 j',
    court: 'Comptés à part, les votes blancs ne peuvent pas annuler une élection.',
    vrai: 'Les votes blancs sont comptés à part depuis 2014, mais ils ne font pas partie des suffrages exprimés. Ils ne peuvent donc pas annuler une élection.',
    origine: 'Une vidéo très partagée sur les réseaux sociaux début octobre affirme qu’au-delà de 50 % de votes blancs, l’élection serait annulée.',
    sources: [CODE_ELECTORAL, CONSEIL],
    debat: { replay: 'logement-etudiant', heure: '31:02', label: 'Logement étudiant, replay du 14 octobre' },
  },
  {
    id: '500-signatures',
    citation: '« Il faut 500 signatures pour se présenter »',
    verdict: 'vrai', date: '16 oct.', dateLongue: '16 octobre', ilYa: 'il y a 4 j',
    court: 'Ce sont des parrainages : seuls des élus peuvent les donner.',
    vrai: 'Pour se présenter à la présidentielle, il faut 500 parrainages d’élus venant d’au moins 30 départements ou collectivités d’outre-mer, sans dépasser 50 par département.',
    origine: 'Une question qui revient souvent dans les commentaires, à l’approche de la publication de la liste des candidats.',
    sources: [CONSEIL, CODE_ELECTORAL],
  },
  {
    id: 'loyers-paris',
    citation: '« Les loyers ont baissé à Paris »',
    verdict: 'imprecis', date: '15 oct.', dateLongue: '15 octobre', ilYa: 'il y a 5 j',
    court: 'Un peu dans certains arrondissements, mais ils montent sur plusieurs années.',
    vrai: 'Les loyers des nouveaux baux ont légèrement baissé dans certains arrondissements sur un an, mais ils restent en hausse sur plusieurs années.',
    origine: 'Une phrase prononcée pendant le débat Logement étudiant du 14 octobre.',
    sources: [OLAP, INSEE],
    debat: { replay: 'logement-etudiant', heure: '12:30', label: 'Logement étudiant, replay du 14 octobre' },
  },
  {
    id: 'moins-de-25-ans',
    citation: '« Les moins de 25 ans votent moins »',
    verdict: 'plutot-vrai', date: '14 oct.', dateLongue: '14 octobre', ilYa: 'il y a 6 j',
    court: 'Ils s’abstiennent plus que la moyenne, surtout aux élections intermédiaires.',
    vrai: 'Les jeunes s’abstiennent plus que la moyenne, surtout aux élections intermédiaires. L’écart est plus faible à la présidentielle, où une majorité de jeunes inscrits votent au moins à un tour.',
    origine: 'Une affirmation entendue pendant le débat Études et bourses du 7 octobre.',
    sources: [INSEE, MINT, CONSEIL],
    debat: { replay: 'etudes-et-bourses', heure: '18:40', label: 'Études et bourses, replay du 7 octobre' },
  },
];

export const verification = (id: string) => VERIFICATIONS.find((x) => x.id === id);
export const VERIFS_RECENTES = ['vote-blanc', '500-signatures', 'moins-de-25-ans'];
