// Glossary A–Z: 27 words explained simply, each with its source.
export type Mot = {
  slug: string;
  mot: string;
  court: string;
  long: string;
  exemple?: string;
  source: { nom: string; url: string };
  /** Other spellings found in texts (highlighted and linked to this word). */
  alias?: string[];
};

const SP = { nom: 'service-public.fr', url: 'https://www.service-public.fr' };
const VP = { nom: 'vie-publique.fr', url: 'https://www.vie-publique.fr' };
const CC = { nom: 'Conseil constitutionnel', url: 'https://www.conseil-constitutionnel.fr' };
const AN = { nom: 'assemblee-nationale.fr', url: 'https://www.assemblee-nationale.fr' };
const SE = { nom: 'senat.fr', url: 'https://www.senat.fr' };
const LF = { nom: 'legifrance.gouv.fr', url: 'https://www.legifrance.gouv.fr' };

export const GLOSSAIRE: Mot[] = [
  { slug: 'abstention', mot: 'Abstention', court: 'Ne pas voter alors qu’on est inscrit·e.',
    long: 'Ne pas aller voter alors qu’on est inscrit·e sur les listes électorales. Le taux d’abstention se calcule sur le nombre d’inscrits.',
    exemple: 'Au 1er tour de la présidentielle 2022, environ 26 % des inscrits se sont abstenus.', source: VP },
  { slug: 'apl', mot: 'APL', court: 'Aide au logement versée par la CAF.',
    long: 'L’aide personnalisée au logement aide à payer le loyer. Elle est versée par la CAF (ou la MSA) et dépend de tes ressources, de ton loyer et de la ville où tu vis.',
    exemple: 'Un étudiant qui loue un studio peut la demander en ligne dès son entrée dans le logement.', source: SP, alias: ['APL'] },
  { slug: 'assemblee-nationale', mot: 'Assemblée nationale', court: 'La chambre des 577 député·es.',
    long: 'L’une des deux chambres du Parlement. Ses 577 député·es, élu·es pour cinq ans, votent les lois, contrôlent le gouvernement et peuvent le renverser par une motion de censure.', source: AN },
  { slug: 'bulletin-nul', mot: 'Bulletin nul', court: 'Un bulletin qui n’est pas compté.',
    long: 'Un bulletin déchiré, annoté ou accompagné d’un autre bulletin dans l’enveloppe. Il est décompté à part et n’entre pas dans les suffrages exprimés.', source: SP },
  { slug: 'bureau-de-vote', mot: 'Bureau de vote', court: 'L’endroit où tu votes.',
    long: 'Le lieu où tu votes, souvent une école ou une mairie. Son adresse figure sur ta carte électorale. Il est généralement ouvert de 8 h à 19 h, parfois jusqu’à 20 h dans les grandes villes.', source: SP },
  { slug: 'circonscription', mot: 'Circonscription', court: 'Territoire qui élit un·e ou plusieurs représentant·es.',
    long: 'Une zone géographique qui élit un·e ou plusieurs représentant·es. Pour les législatives, la France compte 577 circonscriptions : une par député·e.', source: VP },
  { slug: 'cohabitation', mot: 'Cohabitation', court: 'Président·e et majorité de bords opposés.',
    long: 'Situation où le ou la président·e et la majorité de l’Assemblée nationale sont de bords politiques opposés. Le Premier ministre est alors issu de cette majorité.',
    exemple: 'La France a connu trois cohabitations : 1986-1988, 1993-1995 et 1997-2002.', source: VP },
  { slug: 'conseil-constitutionnel', mot: 'Conseil constitutionnel', court: 'Valide les candidatures et proclame les résultats.',
    long: 'Il vérifie que les lois respectent la Constitution. Pour la présidentielle, il contrôle les parrainages, publie la liste des candidats et proclame les résultats officiels.', source: CC },
  { slug: 'constitution', mot: 'Constitution', court: 'Le texte qui organise les pouvoirs.',
    long: 'Le texte le plus important de l’État : il organise les pouvoirs et protège les droits. La Constitution actuelle, celle de la Ve République, date du 4 octobre 1958.', source: CC },
  { slug: 'decret', mot: 'Décret', court: 'Une décision écrite du gouvernement.',
    long: 'Une décision écrite signée par le ou la président·e ou le Premier ministre. Il sert souvent à appliquer une loi ou à fixer une date.',
    exemple: 'La date de l’élection présidentielle est fixée par décret.', source: LF },
  { slug: 'depute', mot: 'Député·e', court: 'Élu·e à l’Assemblée nationale.',
    long: 'Élu·e pour cinq ans dans une circonscription, au scrutin majoritaire à deux tours. Les député·es votent les lois et contrôlent le gouvernement.', source: AN, alias: ['député', 'députée', 'députés'] },
  { slug: 'election-presidentielle', mot: 'Élection présidentielle', court: 'Le scrutin qui élit le chef de l’État pour 5 ans.',
    long: 'Le scrutin qui élit le ou la président·e de la République pour cinq ans, au suffrage universel direct. Si personne n’obtient plus de 50 % des suffrages exprimés au premier tour, les deux premiers s’affrontent au second tour.', source: CC, alias: ['second tour', 'premier tour'] },
  { slug: 'encadrement-des-loyers', mot: 'Encadrement des loyers', court: 'Loyer maximum fixé par quartier.',
    long: 'Règle qui fixe un loyer maximum au mètre carré, selon le quartier et le type de logement. Le propriétaire ne peut pas dépasser ce plafond.',
    exemple: 'Pour un studio de 20 m², le loyer ne peut pas dépasser le plafond fixé pour ce quartier.', source: SP, alias: ['encadrement des loyers'] },
  { slug: 'exprimes', mot: 'Exprimés (suffrages)', court: 'Votes valables, sans les blancs et les nuls.',
    long: 'Les votes valables, une fois retirés les bulletins blancs et nuls. Les pourcentages des résultats sont calculés sur les suffrages exprimés.', source: SP, alias: ['suffrages exprimés', 'voix exprimées', 'exprimés', 'suffrage exprimé'] },
  { slug: 'isoloir', mot: 'Isoloir', court: 'La cabine pour voter en secret.',
    long: 'La cabine où tu glisses ton bulletin dans l’enveloppe, à l’abri des regards. Passer par l’isoloir est obligatoire : il garantit le secret du vote.', source: SP },
  { slug: 'liste-electorale', mot: 'Liste électorale', court: 'Le registre des électeur·rices d’une commune.',
    long: 'Le registre des personnes qui peuvent voter dans une commune. Il faut y être inscrit·e pour voter ; l’inscription est automatique à 18 ans si tu as fait ton recensement.', source: SP, alias: ['listes électorales'] },
  { slug: 'loi', mot: 'Loi', court: 'Une règle votée par le Parlement.',
    long: 'Une règle votée par le Parlement (Assemblée nationale et Sénat), puis promulguée par le ou la président·e de la République.', source: VP },
  { slug: 'majorite-absolue', mot: 'Majorité absolue', court: 'Plus de la moitié des voix.',
    long: 'Plus de la moitié des suffrages exprimés. Pour gagner la présidentielle dès le premier tour, il faut la majorité absolue.', exemple: 'Sur 310 suffrages exprimés, la majorité absolue est de 156 voix.', source: VP },
  { slug: 'mandat', mot: 'Mandat', court: 'La mission confiée à un·e élu·e.',
    long: 'La mission confiée à un·e élu·e, pour une durée fixée : cinq ans pour le ou la président·e et les député·es, six ans pour les sénateur·rices.', source: VP },
  { slug: 'parrainage', mot: 'Parrainage', court: 'Les signatures d’élu·es pour se présenter.',
    long: 'Pour se présenter à la présidentielle, il faut 500 signatures d’élu·es (maires, parlementaires…) venant d’au moins 30 départements, sans dépasser 50 par département.', source: CC, alias: ['parrainages'] },
  { slug: 'premier-ministre', mot: 'Premier ministre', court: 'Chef du gouvernement.',
    long: 'Nommé par le ou la président·e de la République, il ou elle dirige l’action du gouvernement et en répond devant l’Assemblée nationale.', source: VP },
  { slug: 'procuration', mot: 'Procuration', court: 'Confier son vote à quelqu’un.',
    long: 'Confier son vote à un·e électeur·rice de confiance qui votera à ta place. La demande se fait en ligne sur maprocuration.gouv.fr, puis se valide au commissariat ou à la gendarmerie.', source: SP },
  { slug: 'referendum', mot: 'Référendum', court: 'Une question posée directement aux électeur·rices.',
    long: 'Une question posée directement aux électeur·rices, qui répondent par oui ou par non. Le dernier référendum national en France date de 2005.', source: VP },
  { slug: 'scrutin', mot: 'Scrutin', court: 'La façon d’organiser un vote.',
    long: 'La façon d’organiser un vote. La présidentielle utilise un scrutin uninominal majoritaire à deux tours : on vote pour une personne, et il faut la majorité absolue pour gagner.', source: VP, alias: ['scrutin public'] },
  { slug: 'senat', mot: 'Sénat', court: 'La seconde chambre du Parlement.',
    long: 'La seconde chambre du Parlement. Ses 348 sénateur·rices sont élu·es pour six ans par des grands électeurs (surtout des élus locaux) et votent les lois avec l’Assemblée nationale.', source: SE },
  { slug: 'suffrage-universel', mot: 'Suffrage universel', court: 'Le droit de vote pour tous les citoyen·nes majeur·es.',
    long: 'Le droit de vote pour toutes les citoyennes et tous les citoyens majeurs. En France, les femmes votent depuis 1944. Il est direct quand on élit soi-même, indirect quand des élu·es votent à notre place.', source: VP },
  { slug: 'vote-blanc', mot: 'Vote blanc', court: 'Un bulletin vide, compté à part.',
    long: 'Une enveloppe vide ou un bulletin sans nom. Depuis 2014, les votes blancs sont comptés à part, mais ils n’entrent pas dans les suffrages exprimés.', source: SP, alias: ['vote blanc', 'votes blancs', 'bulletins blancs'] },
];

export const GLOSSAIRE_PAR_SLUG = Object.fromEntries(GLOSSAIRE.map((m) => [m.slug, m])) as Record<string, Mot>;

/** Word of the day (rotates every day). */
export function motDuJour(date = new Date()): Mot {
  const jour = Math.floor(date.getTime() / 86_400_000);
  return GLOSSAIRE[jour % GLOSSAIRE.length];
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

export function chercherMots(q: string): Mot[] {
  const n = norm(q.trim());
  if (!n) return GLOSSAIRE;
  return GLOSSAIRE.filter((m) => norm(m.mot).includes(n) || norm(m.court).includes(n) || m.alias?.some((a) => norm(a).includes(n)));
}

/** Terms to highlight inside running text, longest first. */
export const TERMES: { terme: string; slug: string }[] = GLOSSAIRE.flatMap((m) =>
  [m.mot.replace(/\s*\(.*\)$/, ''), ...(m.alias ?? [])].map((t) => ({ terme: t, slug: m.slug })),
).sort((a, b) => b.terme.length - a.terme.length);
