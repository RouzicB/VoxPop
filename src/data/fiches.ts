// Detailed proposal sheets ("Fiche proposition"), written by the editorial team from official programmes.
import type { CandidatId } from './candidats';

export type FicheProposition = {
  candidat: CandidatId;
  theme: string;
  sujet: string;
  titre: string;
  pourToi: string;
  ailleurs: string;
  avantages: [string, string];
  limites: [string, string];
  cout: string;
};

export const FICHES: FicheProposition[] = [
  {
    candidat: 'ines-haddad', theme: 'logement', sujet: 'loyers-etudiants',
    titre: 'Généraliser l’encadrement des loyers dans les villes universitaires',
    pourToi: 'Un loyer plafonné selon le quartier pour un studio ou une chambre.',
    ailleurs: 'Dispositif déjà appliqué dans certaines villes : résultats et limites résumés ici, avec leurs sources.',
    avantages: ['Loyers plus prévisibles', 'Effet direct sur les petites surfaces'],
    limites: ['Contrôle difficile', 'Risque de baisse de l’offre'],
    cout: 'Non chiffré par le candidat',
  },
  {
    candidat: 'thomas-lefevre', theme: 'logement', sujet: 'logement-social-etudiant',
    titre: 'Construire des logements étudiants à loyer réduit près des campus',
    pourToi: 'Plus de places en résidence étudiante, avec un loyer plus bas que le prix du marché.',
    ailleurs: 'Des programmes de construction existent déjà, gérés notamment par les Crous : résultats et limites résumés ici, avec leurs sources.',
    avantages: ['Plus de logements disponibles', 'Loyers plus bas en résidence'],
    limites: ['Délais de construction longs', 'Coût élevé pour l’État'],
    cout: 'Non chiffré par le candidat',
  },
  {
    candidat: 'claire-vasseur', theme: 'logement', sujet: 'apl',
    titre: 'Augmenter les APL pour les moins de 25 ans',
    pourToi: 'Une aide au logement plus élevée chaque mois, versée par la CAF selon tes ressources.',
    ailleurs: 'Les APL ont déjà été revalorisées plusieurs fois : effets et limites résumés ici, avec leurs sources.',
    avantages: ['Effet rapide sur ton budget', 'Aide versée chaque mois'],
    limites: ['Peut faire monter les loyers', 'Coût élevé pour l’État'],
    cout: 'Non chiffré par le candidat',
  },
];

export const fiche = (candidat: string, sujet: string) => FICHES.find((f) => f.candidat === candidat && f.sujet === sujet);
