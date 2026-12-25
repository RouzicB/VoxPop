// The voice reads numbers in full letters; subtitles and transcripts show them as figures.
const NOMBRES = [
  ['mille neuf cent quatre-vingt-six, en quatre-vingt-treize, et en quatre-vingt-dix-sept', '1986, en 1993 et en 1997'],
  ['deux mille quatorze', '2014'],
  ['cinq cent soixante-dix-sept', '577'],
  ['trois cent quarante-huit', '348'],
  ['deux cent cinquante personnes sur mille', '250 personnes sur 1 000'],
  ['autour de mille personnes', 'autour de 1 000 personnes'],
  ['Avec mille personnes', 'Avec 1 000 personnes'],
  ['cinq cents', '500'],
  ['quatre-vingt-un', '81'],
  ['vingt-quatre et vingt-cinq pour cent', '24 % et 25 %'],
  ['vingt-cinq pour cent', '25 %'],
  ['trente pour cent', '30 %'],
  ['vingt pour cent', '20 %'],
  ['dix-huit ans', '18 ans'],
  ['seize ans', '16 ans'],
  ['trente départements', '30 départements'],
  ['trente secondes', '30 secondes'],
  ['cinquante', '50'],
  ['vingt-sept pays', '27 pays'],
  ['vingt heures', '20 heures'],
  ['cent pages', '100 pages'],
  ['zéro bis à sept', '0 bis à 7'],
];

export const affichage = (t) => {
  let r = t;
  for (const [a, b] of NOMBRES) r = r.replace(new RegExp(a, 'gi'), b);
  return r.replace(/ ([!?:;%])/g, '\u00a0$1').replace(/(\d) (?=\d{3}\b|ans\b|pays\b)/g, '$1\u00a0');
};
