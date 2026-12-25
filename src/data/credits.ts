// Authors and licences of the candidate portraits. All come from Wikimedia Commons and were only cropped and resized.
import type { CandidatId } from './candidats';

export type Credit = { candidat: CandidatId; auteur: string; annee: number; licence: string; licenceUrl: string; page: string };

const BY = ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/deed.fr'] as const;
const BY_SA = ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/deed.fr'] as const;
const ZERO = ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.fr'] as const;
const EP = ['© Union européenne, 2024, source : Parlement européen', 'https://www.europarl.europa.eu/legal-notice/fr/'] as const;

const c = (candidat: CandidatId, auteur: string, annee: number, [licence, licenceUrl]: readonly [string, string], fichier: string): Credit => ({
  candidat, auteur, annee, licence, licenceUrl, page: `https://commons.wikimedia.org/wiki/File:${fichier}`,
});

export const CREDITS_PHOTOS: Credit[] = [
  c('nathalie-arthaud', 'Kokluts', 2024, BY_SA, 'Nathalie_Arthaud_(LO)_19-05-2024.jpg'),
  c('gabriel-attal', 'Ismail Aissoub', 2025, BY, 'Gabriel_Attal_2025.jpg'),
  c('nicolas-dupont-aignan', 'Debout la France', 2019, BY_SA, 'Nicolas_Dupont-Aignan,_homme_politique_fran%C3%A7ais.jpg'),
  c('raphael-glucksmann', 'Parlement européen', 2024, EP, '1720448398743_20240708_GLUCKSMANN_Raphael_FR_006.jpg'),
  c('marine-le-pen', 'Vox España', 2025, ZERO, 'Marine_Le_Pen_2025_(cropped).jpg'),
  c('jean-luc-melenchon', 'jlm2017.fr', 2026, BY, 'Jean_Luc_M%C3%A9lenchon_en_mai_2026-_55261894422_(cropped).jpg'),
  c('edouard-philippe', 'Maxime Davaine', 2025, BY, 'Edouard_Philippe_en_2025.png'),
  c('bruno-retailleau', 'Anthony Montardy', 2025, BY, 'Bruno_Retailleau_-_Ministre_de_l%27Int%C3%A9rieur_fran%C3%A7ais.jpg'),
  c('fabien-roussel', 'Zouhaïr Nakara', 2021, BY_SA, 'Fabien_Roussel_2022_(cropped).jpg'),
  c('eric-zemmour', 'Anh De France', 2022, ZERO, 'Portrait_d%27%C3%89ric_Zemmour,_avril_2022.jpg'),
];
