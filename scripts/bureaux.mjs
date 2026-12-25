// Polling stations shown on the map of "Mon vote", one small file per department in public/bureaux.
// Usage: node scripts/bureaux.mjs <work folder>   (about 3 minutes the first time, then it reuses the folder)
//
// Source: "Bureaux de vote et adresses de leurs électeurs", Insee, Licence Ouverte 2.0 (list of September 2022)
// https://www.data.gouv.fr/datasets/bureaux-de-vote-et-adresses-de-leurs-electeurs
// The list has no position: each place is located with the address service of the State (Géoplateforme, IGN).
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const LISTE = 'https://static.data.gouv.fr/resources/bureaux-de-vote-et-adresses-de-leurs-electeurs/20230626-135808/table-bv-reu.csv';
const GEO = 'https://data.geopf.fr/geocodage/search/csv';
const dossier = process.argv[2];
if (!dossier) throw new Error('Usage: node scripts/bureaux.mjs <work folder>');
fs.mkdirSync(dossier, { recursive: true });

/* ---------- CSV ---------- */
function lireCsv(texte) {
  const lignes = [];
  let ligne = [''];
  let guillemets = false;
  for (const c of texte.trim()) {
    if (c === '"') guillemets = !guillemets;
    else if (c === ',' && !guillemets) ligne.push('');
    else if (c === '\n' && !guillemets) { lignes.push(ligne); ligne = ['']; }
    else if (c !== '\r') ligne[ligne.length - 1] += c === '\n' ? ' ' : c;
  }
  lignes.push(ligne);
  const cles = lignes.shift();
  return lignes.map((l) => Object.fromEntries(cles.map((k, i) => [k, (l[i] ?? '').trim()])));
}
const champ = (x) => `"${String(x).replaceAll('"', '')}"`;

/* ---------- 1. The list, grouped by place: a school often holds several stations ---------- */
const fichierListe = path.join(dossier, 'table-bv-reu.csv');
if (!fs.existsSync(fichierListe)) fs.writeFileSync(fichierListe, Buffer.from(await (await fetch(LISTE)).arrayBuffer()));
const bureaux = lireCsv(fs.readFileSync(fichierListe, 'utf8'));

/** "b6 groupe scolaire jules ferry 2" → "groupe scolaire jules ferry" */
const sansNumero = (nom) => nom
  .replace(/^(b\.?v?\.?|bureau( de vote)?|bur\.?)\s*(n\s?o?|no|num(ero)?)?\s*\d+[a-z]?\b[\s:-]*/i, '')
  .replace(/^(n\s?o?\s*)?\d{1,4}\s*[-:]?\s+(?=[a-z]{3})/i, '')
  .replace(/\s+(b(ureau|v)?\s*)?\d+$/, '')
  .replace(/\s+bur(eau)?\.?$/i, '')
  .replace(/^(\d+\s?(er|e|eme) )?(bureau|bur)( de vote)?( unique)?( n)?$|^unique( n)?$/i, '')
  .trim();

const lieux = new Map();
for (const b of bureaux) {
  const nom = sansNumero(b.libelle_reu);
  const cle = [b.code_commune, nom, b.num_voie_reu, b.voie_reu.toLowerCase()].join('|');
  if (!lieux.has(cle)) lieux.set(cle, { insee: b.code_commune, nom, voie: [b.num_voie_reu, b.voie_reu].filter(Boolean).join(' '), commune: b.commune_reu, codes: [] });
  lieux.get(cle).codes.push(b.code);
}
const liste = [...lieux.values()];
console.log(`${bureaux.length} bureaux dans ${liste.length} lieux`);

/* ---------- 2. Positions: by address, by name, then the town hall ---------- */
async function localiser(nom, index, valeurs) {
  const T = 6000;
  const paquets = Array.from({ length: Math.ceil(valeurs.length / T) }, (_, i) => i);
  const res = [];
  await Promise.all([0, 1, 2].map(async () => {
    for (let i = paquets.shift(); i !== undefined; i = paquets.shift()) {
      const csv = `id,q,insee\n${valeurs.slice(i * T, (i + 1) * T).map(([id, q, insee]) => [id, champ(q), insee].join(',')).join('\n')}`;
      // The name holds a print of the question: an answer is never reused for another list
      const cache = path.join(dossier, `${nom}-${i}-${createHash('md5').update(csv).digest('hex').slice(0, 8)}.csv`);
      if (!fs.existsSync(cache)) {
        const corps = new FormData();
        corps.append('data', new Blob([csv]), 'lieux.csv');
        corps.append('columns', 'q');
        corps.append('citycode', 'insee');
        corps.append('indexes', index);
        const r = await fetch(GEO, { method: 'POST', body: corps });
        if (!r.ok) throw new Error(`${nom} ${i} : ${r.status} ${await r.text()}`);
        fs.writeFileSync(cache, await r.text());
      }
      for (const l of lireCsv(fs.readFileSync(cache, 'utf8'))) if (l.result_status === 'ok') res[l.id] = { ...l, note: +l.result_score, pos: [+l.longitude, +l.latitude] };
    }
  }));
  return res;
}

const adresses = await localiser('adresse', 'address', liste.map((l, i) => [i, l.voie || l.nom || 'mairie', l.insee]));
const noms = await localiser('nom', 'poi', liste.map((l, i) => [i, l.nom || 'mairie', l.insee]));
const mairies = await localiser('mairie', 'poi', [...new Set(liste.map((l) => l.insee))].map((c) => [c, 'mairie', c]));

const km = ([a, b], [c, d]) => Math.hypot((a - c) * Math.cos((b * Math.PI) / 180), b - d) * 111.3;
const BATIMENT = /mairie|enseignement|sport|cultur|salle|maison|gymnase|stade|piscine|musée|bibliothèque|théâtre|château|église|administratif|hôpital|retraite/;
const PAS_BATIMENT = /lieu-dit|cours d'eau|réservoir|^administratif$/;
const estMairie = (l) => /mairie|h[oô]tel de ville|salle du conseil/i.test(`${l.nom} ${l.voie}`) && !/annexe|ancienne|deleguee|ex /i.test(l.nom);

/** { pos, sur } : sur = false when only the town is known */
function position(l, i) {
  const a = adresses[i];
  const n = noms[i];
  const m = mairies[l.insee];
  const batiment = n && BATIMENT.test(n.result_category) && !PAS_BATIMENT.test(n.result_category) ? n : null;
  const parAdresse = a && a.note >= 0.6 && a.result_type !== 'municipality' ? a : null;
  if (parAdresse?.result_type === 'housenumber') return { pos: a.pos, sur: true, nomme: batiment?.note >= 0.75 && km(a.pos, batiment.pos) < 0.6 ? batiment : null };
  if (batiment?.note >= 0.7 && (!parAdresse || km(parAdresse.pos, batiment.pos) < 2)) return { pos: batiment.pos, sur: true, nomme: batiment.note >= 0.75 ? batiment : null };
  if (parAdresse) return { pos: a.pos, sur: true };
  if (m && m.note >= 0.7 && m.result_category === 'mairie') return { pos: m.pos, sur: estMairie(l), nomme: estMairie(l) ? m : null };
  const commune = a ?? n ?? m;
  return commune ? { pos: commune.pos, sur: false } : null;
}

/* ---------- 3. Readable names: the list has neither accents nor capitals ---------- */
const ACCENTS = { ecole: 'école', ecoles: 'écoles', elementaire: 'élémentaire', elem: 'élémentaire', fetes: 'fêtes', fete: 'fête', hotel: 'hôtel', college: 'collège', lycee: 'lycée', prefecture: 'préfecture', reunion: 'réunion', reunions: 'réunions', mediatheque: 'médiathèque', bibliotheque: 'bibliothèque', theatre: 'théâtre', chateau: 'château', eglise: 'église', cinema: 'cinéma', musee: 'musée', preau: 'préau', deleguee: 'déléguée', delegue: 'délégué', general: 'général', generale: 'générale', refectoire: 'réfectoire', ceremonie: 'cérémonie', ceremonies: 'cérémonies', activites: 'activités', activite: 'activité', residence: 'résidence', cote: 'côté', mat: 'maternelle', maternel: 'maternelle', prim: 'primaire', scol: 'scolaire', gr: 'groupe', gs: 'groupe scolaire', gymn: 'gymnase', polyval: 'polyvalente', st: 'saint', ste: 'sainte', rdc: 'rez-de-chaussée', etage: 'étage' };
const COMMUNS = new Set('mairie salle salles école écoles des de du la le les l d et a à au aux en sur sous dans fêtes fête polyvalente polyvalent maternelle scolaire élémentaire groupe primaire centre maison ville espace hôtel foyer gymnase conseil annexe communale communal municipal municipale culturel culturelle associations association restaurant quartier loisirs ancienne ancien collège lycée rural rurale mariages sports sport réunion réunions complexe socio cantine délégué déléguée général générale bourg préau sportif sportive social sociale mixte tous pour hall parc médiathèque bibliothèque réfectoire halle nord sud est ouest activités activité accueil club animation pôle publique public multi musique théâtre château église cinéma musée cour garderie bureau bâtiment entrée étage résidence cérémonie cérémonies honneur personnes âgées village place rue avenue'.split(' '));
const majuscule = (s) => s.charAt(0).toLocaleUpperCase('fr') + s.slice(1);
function joli(nom) {
  const mots = nom.toLowerCase().split(/\s+/).filter(Boolean).map((m) => ACCENTS[m] ?? m);
  const s = mots.map((m, i) => (COMMUNS.has(m) || (m.length === 1 && i < mots.length - 1 && 'ld'.includes(m)) ? m : majuscule(m))).join(' ');
  return majuscule(s.replace(/\b([ld]) (?=\S)/g, '$1’').replace(/\bElémentaire/g, 'élémentaire'));
}
/** ["1","2","3","7"] → "1 à 3, 7" */
function numeros(codes) {
  const n = [...new Set(codes)].sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
  const suites = [];
  for (const c of n) {
    const s = suites.at(-1);
    if (s && /^\d+$/.test(c) && /^\d+$/.test(s[1]) && +c === +s[1] + 1) s[1] = c;
    else suites.push([c, c]);
  }
  return suites.map(([a, b]) => (a === b ? a : +b === +a + 1 ? `${a}, ${b}` : `${a} à ${b}`)).join(', ');
}

/* ---------- 4. One file per department ---------- */
const parDep = new Map();
let approx = 0;
let perdus = 0;
liste.forEach((l, i) => {
  const p = position(l, i);
  if (!p || !p.pos[0]) { perdus += l.codes.length; return; }
  const dep = l.insee.startsWith('97') ? l.insee.slice(0, 3) : l.insee.slice(0, 2);
  const a = adresses[i];
  const ville = a?.result_city || noms[i]?.result_city || mairies[l.insee]?.result_city || joli(l.commune);
  const rue = a && a.note >= 0.6 && /housenumber|street|locality/.test(a.result_type) ? a.result_name : '';
  const nom = p.nomme?.result_name.replaceAll("'", '’') || joli(l.nom) || 'Bureau de vote';
  const pos = p.pos.map((x) => +x.toFixed(5));
  const d = parDep.get(dep) ?? parDep.set(dep, new Map()).get(dep);
  const cle = `${pos.map((x) => x.toFixed(4))}|${nom.toLowerCase()}`;
  if (d.has(cle)) d.get(cle).codes.push(...l.codes);
  else d.set(cle, { pos, nom, rue: rue.replaceAll("'", '’'), ville: ville.replaceAll("'", '’'), codes: [...l.codes], sur: p.sur });
  if (!p.sur) approx += l.codes.length;
});

const sortie = path.resolve('public/bureaux');
fs.rmSync(sortie, { recursive: true, force: true });
fs.mkdirSync(sortie, { recursive: true });
const index = [];
let octets = 0;
let total = 0;
for (const [dep, d] of [...parDep].sort(([a], [b]) => a.localeCompare(b))) {
  const L = [...d.values()];
  total += L.length;
  // [longitude, latitude, name, street, town, station numbers, 1 when only the town is known]
  const json = JSON.stringify(L.map((x) => [...x.pos, x.nom, x.rue, x.ville, numeros(x.codes), ...(x.sur ? [] : [1])]));
  octets += json.length;
  fs.writeFileSync(path.join(sortie, `${dep}.json`), json);
  const lon = L.map((x) => x.pos[0]).sort((a, b) => a - b);
  const lat = L.map((x) => x.pos[1]).sort((a, b) => a - b);
  const q = (t, r) => t[Math.round((t.length - 1) * r)];
  // Department, centre, number of stations, box: used before the zoom, and to know which file to load
  index.push([dep, +q(lon, 0.5).toFixed(3), +q(lat, 0.5).toFixed(3), L.reduce((s, x) => s + x.codes.length, 0), +lon[0].toFixed(2), +lat[0].toFixed(2), +lon.at(-1).toFixed(2), +lat.at(-1).toFixed(2)]);
}
fs.writeFileSync(path.join(sortie, 'index.json'), JSON.stringify(index));
console.log(`${total} points, ${parDep.size} départements, ${Math.round(octets / 1024)} Ko ; ${approx} bureaux placés à la mairie faute d’adresse claire, ${perdus} sans position`);
