// Laws voted in the Senate (public ballots), group by group and seat by seat.
import type { IconName } from '../components/icons/iconData';

export type GroupeId = 'CRCE-K' | 'GEST' | 'SER' | 'RDSE' | 'RDPI' | 'UCI' | 'LIRT' | 'LR' | 'UNT' | 'NI';

export type Groupe = {
  id: GroupeId;
  nom: string;
  legende: string;
  sieges: number;
  couleur: string;
  /** 0 = far left of the hemicycle, 1 = far right (only used for the layout). */
  position: number;
};

// Ordered as in the hemicycle, from left to right. Composition on 8 December 2026.
export const GROUPES: Groupe[] = [
  { id: 'CRCE-K', nom: 'Communiste Républicain Citoyen et Écologiste — Kanaky', legende: 'Communistes (CRCE-K)', sieges: 18, couleur: 'var(--groupe-crce)', position: 0 },
  { id: 'GEST', nom: 'Écologiste — Solidarité et Territoires', legende: 'Écologistes (GEST)', sieges: 15, couleur: 'var(--groupe-gest)', position: 0.1 },
  { id: 'SER', nom: 'Socialiste, Écologiste et Républicain', legende: 'Socialistes (SER)', sieges: 62, couleur: 'var(--groupe-ser)', position: 0.2 },
  { id: 'RDSE', nom: 'Rassemblement Démocratique et Social Européen', legende: 'RDSE', sieges: 18, couleur: 'var(--groupe-rdse)', position: 0.45 },
  { id: 'RDPI', nom: 'Rassemblement des démocrates, progressistes et indépendants', legende: 'RDPI', sieges: 16, couleur: 'var(--groupe-rdpi)', position: 0.5 },
  { id: 'UCI', nom: 'Union Centriste et Indépendants', legende: 'Centristes (UCI)', sieges: 63, couleur: 'var(--groupe-uci)', position: 0.6 },
  { id: 'LIRT', nom: 'Les Indépendants — République et Territoires', legende: 'Indépendants (LIRT)', sieges: 14, couleur: 'var(--groupe-lirt)', position: 0.7 },
  { id: 'LR', nom: 'Les Républicains', legende: 'Républicains (LR)', sieges: 124, couleur: 'var(--groupe-lr)', position: 0.8 },
  { id: 'UNT', nom: 'Union Nationale pour les Territoires', legende: 'UNT', sieges: 15, couleur: 'var(--groupe-unt)', position: 0.9 },
  { id: 'NI', nom: 'Non-inscrits', legende: 'Non-inscrits', sieges: 3, couleur: 'var(--groupe-ni)', position: 0.95 },
];

export const TOTAL_SIEGES = 348;

export type Choix = 'pour' | 'contre' | 'abstention' | 'sansVote';
export const CHOIX: Choix[] = ['pour', 'contre', 'abstention', 'sansVote'];
export const COULEURS_VOTE: Record<Choix, string> = {
  pour: 'var(--vote-pour)',
  contre: 'var(--palette-terracotta)',
  abstention: 'var(--palette-moutarde)',
  sansVote: 'var(--vote-absent)',
};
export const LIBELLES_VOTE: Record<Choix, string> = {
  pour: 'Pour',
  contre: 'Contre',
  abstention: 'Abstention',
  sansVote: 'Ne prend pas part au vote',
};

export type Repartition = Record<Choix, number>;

export type Bref = { icone: IconName; titre: string; texte: string };

export type Loi = {
  id: string;
  numero: number;
  type: 'Projet de loi' | 'Proposition de loi';
  titre: string;
  theme: string;
  jour: string; // "08"
  mois: string; // "déc"
  moisLong: string; // "Décembre 2026"
  date: string; // "mardi 8 décembre 2026"
  seance: string; // "Séance du 8 décembre"
  resume: string;
  /** The same summary in pictures: two measures, then the people concerned. */
  enBref: [Bref, Bref, Bref];
  total: Repartition;
  /** Vote of each group. When missing it is derived from the totals (see repartitionParGroupe). */
  groupes?: Partial<Record<GroupeId, Repartition>>;
  /** Where the law leans: 0 supported by the left of the hemicycle, 1 by the right, 0.5 broadly shared. */
  penchant: number;
};

export const LOIS: Loi[] = [
  {
    id: 'logement-etudiant', numero: 112, type: 'Projet de loi', titre: 'Projet de loi pour le logement étudiant', theme: 'Logement',
    jour: '08', mois: 'déc', moisLong: 'Décembre 2026', date: 'mardi 8 décembre 2026', seance: 'Séance du 8 décembre',
    resume: 'Le texte plafonne les loyers des logements étudiants près des campus et crée un guichet unique pour les aides.',
    enBref: [
      { icone: 'logement', titre: 'Loyers plafonnés', texte: 'pour les logements étudiants près des campus' },
      { icone: 'user-round', titre: 'Guichet unique', texte: 'un seul endroit pour toutes les aides' },
      { icone: 'graduation-cap', titre: 'Étudiant·es', texte: 'surtout près des campus' },
    ],
    total: { pour: 198, contre: 112, abstention: 24, sansVote: 14 }, penchant: 0.75,
    groupes: {
      'CRCE-K': { pour: 0, contre: 18, abstention: 0, sansVote: 0 },
      GEST: { pour: 0, contre: 15, abstention: 0, sansVote: 0 },
      SER: { pour: 4, contre: 52, abstention: 4, sansVote: 2 },
      RDSE: { pour: 9, contre: 3, abstention: 5, sansVote: 1 },
      RDPI: { pour: 14, contre: 0, abstention: 2, sansVote: 0 },
      UCI: { pour: 44, contre: 6, abstention: 9, sansVote: 4 },
      LIRT: { pour: 13, contre: 0, abstention: 1, sansVote: 0 },
      LR: { pour: 110, contre: 6, abstention: 3, sansVote: 5 },
      UNT: { pour: 4, contre: 10, abstention: 0, sansVote: 1 },
      NI: { pour: 0, contre: 2, abstention: 0, sansVote: 1 },
    },
  },
  {
    id: 'centres-de-sante', numero: 108, type: 'Proposition de loi', titre: 'Proposition de loi sur les centres de santé de proximité', theme: 'Santé',
    jour: '03', mois: 'déc', moisLong: 'Décembre 2026', date: 'jeudi 3 décembre 2026', seance: 'Séance du 3 décembre',
    resume: 'Finance l’ouverture de centres de santé dans les communes sans médecin à moins de 30 minutes.',
    enBref: [
      { icone: 'heart-pulse', titre: 'Centres de santé', texte: 'le texte finance leur ouverture' },
      { icone: 'clock', titre: '30 minutes', texte: 'sans médecin plus proche, une commune est concernée' },
      { icone: 'map-pin', titre: 'Communes sans médecin', texte: 'et leurs habitant·es' },
    ],
    total: { pour: 241, contre: 86, abstention: 11, sansVote: 10 }, penchant: 0.5,
  },
  {
    id: 'stages-alternance', numero: 104, type: 'Projet de loi', titre: 'Projet de loi sur les stages et l’alternance', theme: 'Emploi',
    jour: '26', mois: 'nov', moisLong: 'Novembre 2026', date: 'jeudi 26 novembre 2026', seance: 'Séance du 26 novembre',
    resume: 'Fixe une gratification dès le premier mois de stage et limite la durée des stages hors cursus.',
    enBref: [
      { icone: 'hand-coins', titre: 'Dès le 1er mois', texte: 'une gratification pour chaque stage' },
      { icone: 'timer', titre: 'Durée limitée', texte: 'pour les stages hors cursus' },
      { icone: 'graduation-cap', titre: 'Stagiaires', texte: 'et alternant·es' },
    ],
    total: { pour: 141, contre: 172, abstention: 25, sansVote: 10 }, penchant: 0.25,
  },
  {
    id: 'renovation-energetique', numero: 99, type: 'Proposition de loi', titre: 'Proposition de loi sur la rénovation énergétique des logements', theme: 'Environnement',
    jour: '19', mois: 'nov', moisLong: 'Novembre 2026', date: 'jeudi 19 novembre 2026', seance: 'Séance du 19 novembre',
    resume: 'Avance le calendrier d’interdiction de location des logements les plus mal isolés.',
    enBref: [
      { icone: 'calendar', titre: 'Plus tôt', texte: 'le calendrier d’interdiction de location avance' },
      { icone: 'logement', titre: 'Logements mal isolés', texte: 'les plus énergivores d’abord' },
      { icone: 'users', titre: 'Locataires', texte: 'et propriétaires qui louent' },
    ],
    total: { pour: 205, contre: 118, abstention: 16, sansVote: 9 }, penchant: 0.35,
  },
  {
    id: 'mineurs-en-ligne', numero: 95, type: 'Proposition de loi', titre: 'Proposition de loi sur la protection des mineurs en ligne', theme: 'Numérique',
    jour: '12', mois: 'nov', moisLong: 'Novembre 2026', date: 'jeudi 12 novembre 2026', seance: 'Séance du 12 novembre',
    resume: 'Impose une vérification de l’âge sur les réseaux sociaux et un contrôle parental activé par défaut.',
    enBref: [
      { icone: 'shield-check', titre: 'Âge vérifié', texte: 'pour accéder aux réseaux sociaux' },
      { icone: 'lock', titre: 'Contrôle parental', texte: 'activé par défaut' },
      { icone: 'smartphone', titre: 'Moins de 18 ans', texte: 'et leurs parents' },
    ],
    total: { pour: 312, contre: 8, abstention: 20, sansVote: 8 }, penchant: 0.5,
  },
  {
    id: 'mobilites-rurales', numero: 91, type: 'Projet de loi', titre: 'Projet de loi sur les mobilités en zone rurale', theme: 'Transports',
    jour: '05', mois: 'nov', moisLong: 'Novembre 2026', date: 'jeudi 5 novembre 2026', seance: 'Séance du 5 novembre',
    resume: 'Crée un forfait transport régional pour les moins de 26 ans et finance des lignes de car à la demande.',
    enBref: [
      { icone: 'wallet', titre: 'Forfait régional', texte: 'de transport pour les moins de 26 ans' },
      { icone: 'map', titre: 'Cars à la demande', texte: 'de nouvelles lignes financées' },
      { icone: 'map-pin', titre: 'Zones rurales', texte: 'et leurs habitant·es' },
    ],
    total: { pour: 120, contre: 190, abstention: 30, sansVote: 8 }, penchant: 0.15,
  },
];

export const loi = (id: string) => LOIS.find((l) => l.id === id);

export const exprimes = (r: Repartition) => r.pour + r.contre;
export const majorite = (r: Repartition) => Math.floor(exprimes(r) / 2) + 1;
export const estAdopte = (r: Repartition) => r.pour >= majorite(r);

/**
 * Vote of each group. Uses the official breakdown when available; otherwise spreads the totals
 * over the groups (iterative proportional fitting on each group's distance to the law's lean),
 * so that every row and every column adds up exactly.
 */
export function repartitionParGroupe(l: Loi): Record<GroupeId, Repartition> {
  if (l.groupes && Object.keys(l.groupes).length === GROUPES.length) return l.groupes as Record<GroupeId, Repartition>;
  const shared = Math.abs(l.penchant - 0.5) < 0.01;
  const m = GROUPES.map((g) => {
    const d = Math.abs(g.position - l.penchant);
    const pour = shared ? 1 : Math.exp(-(d * d) / 0.06) + 0.05;
    const contre = shared ? (g.position < 0.15 || g.position > 0.85 ? 0.6 : 0.15) : 1 - Math.exp(-(d * d) / 0.06) + 0.05;
    return [pour, contre, 0.12, 0.06].map((w) => w * g.sieges);
  });
  const cols = CHOIX.map((c) => l.total[c]);
  for (let it = 0; it < 60; it++) {
    m.forEach((row, i) => {
      const s = row.reduce((a, b) => a + b, 0);
      row.forEach((_, j) => (row[j] *= GROUPES[i].sieges / s));
    });
    cols.forEach((target, j) => {
      const s = m.reduce((a, row) => a + row[j], 0);
      m.forEach((row) => (row[j] *= target / s));
    });
  }
  // Round each row exactly (largest remainder), then fix the columns by moving single seats.
  const r = m.map((row, i) => {
    const fl = row.map(Math.floor);
    let rest = GROUPES[i].sieges - fl.reduce((a, b) => a + b, 0);
    row.map((x, j) => [x - Math.floor(x), j] as const).sort((a, b) => b[0] - a[0]).forEach(([, j]) => {
      if (rest > 0) { fl[j]++; rest--; }
    });
    return fl;
  });
  for (let guard = 0; guard < 400; guard++) {
    const diff = cols.map((t, j) => t - r.reduce((a, row) => a + row[j], 0));
    const plus = diff.findIndex((x) => x > 0);
    const moins = diff.findIndex((x) => x < 0);
    if (plus < 0 || moins < 0) break;
    let best = -1, bestGap = -Infinity;
    r.forEach((row, i) => {
      if (row[moins] > 0) {
        const gap = m[i][plus] - row[plus];
        if (gap > bestGap) { bestGap = gap; best = i; }
      }
    });
    if (best < 0) break;
    r[best][moins]--; r[best][plus]++;
  }
  return Object.fromEntries(GROUPES.map((g, i) => [g.id, { pour: r[i][0], contre: r[i][1], abstention: r[i][2], sansVote: r[i][3] }])) as Record<GroupeId, Repartition>;
}

/** Majority position of a group: Pour, Contre or Divisé. */
export function positionGroupe(r: Repartition): 'Pour' | 'Contre' | 'Divisé' {
  const total = r.pour + r.contre + r.abstention + r.sansVote;
  if (r.pour > total / 2) return 'Pour';
  if (r.contre > total / 2) return 'Contre';
  return 'Divisé';
}

export type Siege = { n: number; rangee: number; x: number; y: number; groupe: GroupeId; choix: Choix };

/** Seats on concentric arcs, groups placed by angle from left to right, as in the hemicycle. */
export function hemicycle(l: Loi, rangees = 11): Siege[] {
  const rInt = 0.36, rExt = 1;
  const radii = Array.from({ length: rangees }, (_, i) => rInt + ((rExt - rInt) * i) / (rangees - 1));
  const sum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.round((TOTAL_SIEGES * r) / sum));
  counts[rangees - 1] += TOTAL_SIEGES - counts.reduce((a, b) => a + b, 0);
  const pts: { a: number; r: number; rangee: number }[] = [];
  radii.forEach((r, i) => {
    const n = counts[i];
    for (let k = 0; k < n; k++) pts.push({ a: Math.PI - (Math.PI * (k + 0.5)) / n, r, rangee: i + 1 });
  });
  pts.sort((p, q) => q.a - p.a || p.r - q.r);
  const parGroupe = repartitionParGroupe(l);
  const seq: { groupe: GroupeId; choix: Choix }[] = [];
  for (const g of GROUPES) {
    const rep = parGroupe[g.id];
    // within a group: votes for on the outer side, then abstentions, no-votes and votes against
    for (const c of ['pour', 'abstention', 'sansVote', 'contre'] as Choix[]) for (let k = 0; k < rep[c]; k++) seq.push({ groupe: g.id, choix: c });
  }
  return pts.map((p, i) => ({
    n: i + 1,
    rangee: p.rangee,
    x: Math.cos(p.a) * p.r,
    y: Math.sin(p.a) * p.r,
    ...seq[i],
  }));
}
