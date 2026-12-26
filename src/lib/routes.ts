// App shell settings of each route (mobile bar, tab bar, full-screen pages…).

export type Handle = {
  /** Mobile top bar: "accueil" (logo), "racine" (big title) or "retour" (back + centered title). */
  barre?: 'accueil' | 'racine' | 'retour' | 'aucune';
  titre?: string;
  /** Where "Retour" goes, instead of the page before: from one theme to another, the way out stays the same. */
  retour?: string;
  actions?: ('partager' | 'garder')[];
  /** Full-screen pages (welcome) hide header, footer and tab bar. */
  plein?: boolean;
  /** Immersive pages (shorts): full screen on mobile, header kept on desktop, no footer. */
  immersif?: boolean;
  /** Mobile only: no top bar and no tab bar (the page brings its own controls, e.g. live debate). */
  sansOnglets?: boolean;
};

/** First match wins: fixed paths come before ":param" ones. */
const ROUTES: [string, Handle][] = [
  ['/', { barre: 'accueil' }],
  ['/bienvenue', { plein: true }],

  ['/comparer', { barre: 'racine', titre: 'Comparer' }],
  ['/comparer/:theme', { titre: 'Thème', retour: '/comparer', actions: ['partager'] }],
  ['/comparer/:theme/:sujet', { titre: 'Comparer', retour: '/comparer', actions: ['partager', 'garder'] }],
  ['/candidats/:id', { titre: 'Fiche candidat', actions: ['partager'] }],
  ['/candidats/:id/:sujet', { titre: 'Proposition', actions: ['partager', 'garder'] }],

  ['/comprendre', { barre: 'racine', titre: 'Comprendre' }],
  ['/comprendre/senat', { titre: 'Lois votées au Sénat' }],
  ['/comprendre/senat/:loi', { titre: 'Vote au Sénat', actions: ['partager'] }],
  ['/comprendre/partis', { titre: 'Les partis politiques' }],
  ['/comprendre/partis/:slug', { titre: 'Parti politique', actions: ['partager'] }],
  ['/comprendre/:sujet', { titre: 'Comprendre', actions: ['partager'] }],
  ['/decryptages/:id', { titre: 'Décryptage', actions: ['partager', 'garder'] }],
  ['/infographies/qui-peut-se-presenter', { titre: 'Infographie', actions: ['partager'] }],
  ['/glossaire', { titre: 'Glossaire A–Z' }],
  ['/quiz', { titre: 'Quiz' }],
  ['/shorts', { barre: 'aucune', immersif: true }],
  ['/shorts/:id', { barre: 'aucune', immersif: true }],

  ['/debats', { barre: 'racine', titre: 'Débats' }],
  ['/debats/direct', { barre: 'aucune', sansOnglets: true, titre: 'Débat en direct' }],
  ['/debats/direct/rejoindre', { titre: 'Rejoindre le direct' }],
  ['/debats/direct/signalement', { titre: 'Mes signalements' }],
  ['/debats/replays/:id', { titre: 'Replay', actions: ['partager', 'garder'] }],

  ['/verifier', { barre: 'racine', titre: 'Vérifier' }],
  ['/verifier/:id', { titre: 'Vérification', actions: ['partager', 'garder'] }],

  ['/mon-vote', { titre: 'Mon vote' }],
  ['/compte', { titre: 'Préférences' }],
  ['/compte/donnees', { titre: 'Mes données' }],
  ['/compte/signalements', { titre: 'Mes signalements' }],
  ['/connexion', { titre: 'Connexion' }],
  ['/inscription', { titre: 'Créer un compte' }],
  ['/mot-de-passe-oublie', { titre: 'Mot de passe oublié' }],

  ['/methode', { titre: 'Méthode et neutralité' }],
  ['/methode/equite', { titre: 'Équité' }],
  ['/methode/charte', { titre: 'Charte de modération' }],
  ['/methode/accessibilite', { titre: 'Accessibilité' }],
];

const INTROUVABLE: Handle = { titre: 'Page introuvable' };

export function handleDe(pathname: string): Handle {
  const segments = pathname.split('/');
  const route = ROUTES.find(([motif]) => {
    const m = motif.split('/');
    return m.length === segments.length && m.every((s, i) => s.startsWith(':') || s === segments[i]);
  });
  return route?.[1] ?? INTROUVABLE;
}
