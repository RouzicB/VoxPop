// The map of polling stations ("Mon vote", step 4): background in the colours of the site, and the points.
import type { FeatureCollection, GeoJsonProperties, Point } from 'geojson';
import type { ExpressionSpecification, FilterSpecification, LayerSpecification, StyleSpecification } from 'maplibre-gl';

/** One place in public/bureaux/<department>.json, written by scripts/bureaux.mjs. The last value is 1 when only the town is known. */
type Ligne = [lon: number, lat: number, nom: string, rue: string, ville: string, numeros: string, approx?: 1];
/** One department in public/bureaux/index.json, with its box. */
type Departement = [code: string, lon: number, lat: number, bureaux: number, ouest: number, sud: number, est: number, nord: number];

export type Bureau = { id: string; pos: [number, number]; nom: string; rue: string; ville: string; numeros: string; approx: boolean };
export type Points = FeatureCollection<Point>;

const point = (coordinates: number[], properties: GeoJsonProperties): Points['features'][number] => ({ type: 'Feature', geometry: { type: 'Point', coordinates }, properties });
export const collection = (features: Points['features']): Points => ({ type: 'FeatureCollection', features });

/** Below this zoom, one bubble per department; above, the stations themselves. */
export const ZOOM_BUREAUX = 8;

let index: Promise<Departement[]> | undefined;
const fichiers = new Map<string, Promise<Bureau[]>>();
const lire = async <T>(nom: string): Promise<T> => {
  const r = await fetch(`/bureaux/${nom}.json`);
  if (!r.ok) throw new Error(`bureaux ${nom} : ${r.status}`);
  return r.json();
};

const lireIndex = () => (index ??= lire<Departement[]>('index').catch((e) => { index = undefined; throw e; }));

export async function departements(): Promise<Points> {
  return collection((await lireIndex()).map(([code, lon, lat, n]) => point([lon, lat], { code, n, texte: n.toLocaleString('fr-FR') })));
}

/** Every station of the departments seen in this box. Each file is asked only once. */
export async function bureauxDans(ouest: number, sud: number, est: number, nord: number): Promise<Bureau[]> {
  const vus = (await lireIndex()).filter(([, , , , o, s, e, n]) => o <= est && e >= ouest && s <= nord && n >= sud);
  const listes = vus.map(([code]) => {
    if (!fichiers.has(code)) {
      const f = lire<Ligne[]>(code).then((l) => l.map(([lon, lat, nom, rue, ville, numeros, approx], i) => ({ id: `${code}-${i}`, pos: [lon, lat] as [number, number], nom, rue, ville, numeros, approx: !!approx })));
      fichiers.set(code, f);
      f.catch(() => fichiers.delete(code)); // tried again at the next move
    }
    return fichiers.get(code)!;
  });
  return (await Promise.all(listes)).flat();
}

export const enPoints = (l: Bureau[]): Points => collection(l.map((b) => point(b.pos, { id: b.id, nom: b.nom })));

/** Distance in metres, good enough at the scale of a town. */
export const metres = ([a, b]: [number, number], [c, d]: [number, number]) => Math.hypot((a - c) * Math.cos((b * Math.PI) / 180), b - d) * 111_300;

/** precise: down to the number in the street */
export type Adresse = { pos: [number, number]; zoom: number; precise: boolean };

/** Address service of the State (Géoplateforme, IGN): free, without a key. null when nothing matches. */
export async function chercherAdresse(q: string): Promise<Adresse | null> {
  const r = await fetch(`https://data.geopf.fr/geocodage/search?limit=1&q=${encodeURIComponent(q)}`);
  if (!r.ok) throw new Error(`adresse : ${r.status}`);
  const f = (await r.json()).features[0];
  if (!f || f.properties.score < 0.45) return null;
  const zooms: Record<string, number> = { housenumber: 14, street: 13.8, locality: 13.2 };
  return { pos: f.geometry.coordinates, zoom: zooms[f.properties.type] ?? 12, precise: f.properties.type === 'housenumber' };
}

/* ---------- Background ---------- */

const CLAIR = {
  sol: '#f6eee0', bois: '#dde5cf', parc: '#d2dec1', eau: '#aacfda', bati: '#eadfcd', route: '#ffffff', bord: '#dfd1bc', grande: '#f8dd9a', bordGrande: '#dfb75f', rail: '#cdbeac', limite: '#b49c88',
  texte: '#3a2620', doux: '#6b5649', halo: '#fffaf2', eauTexte: '#2f5f73', point: '#c65a3a', bulle: '#2f5f73', surBulle: '#fffcf7', trait: '#fffcf7',
};
const SOMBRE: typeof CLAIR = {
  sol: '#251a16', bois: '#28301f', parc: '#2d3823', eau: '#16343f', bati: '#33251f', route: '#4d3a31', bord: '#19110e', grande: '#805718', bordGrande: '#19110e', rail: '#54433a', limite: '#8a7365',
  texte: '#f8f0e3', doux: '#cbb9a8', halo: '#1b1310', eauTexte: '#8ec5d9', point: '#e2793a', bulle: '#8ec5d9', surBulle: '#17100e', trait: '#17100e',
};

const NOM: ExpressionSpecification = ['coalesce', ['get', 'name:fr'], ['get', 'name']];
const parZoom = (...v: number[]) => ['interpolate', ['exponential', 1.5], ['zoom'], ...v] as unknown as ExpressionSpecification;
const classe = (...c: string[]): FilterSpecification => ['in', ['get', 'class'], ['literal', c]];

export function styleCarte(sombre: boolean, points: { departements: Points; bureaux: Points; choisi: Points }): StyleSpecification {
  const c = sombre ? SOMBRE : CLAIR;
  const tuiles = { source: 'fond' };

  const fond = (id: string, couche: string, couleur: string, filter?: FilterSpecification, minzoom = 0): LayerSpecification =>
    ({ id, type: 'fill', ...tuiles, 'source-layer': couche, minzoom, ...(filter ? { filter } : {}), paint: { 'fill-color': couleur } });
  const route = (id: string, classes: string[], minzoom: number, largeur: number[], couleur: string, bord: string): LayerSpecification[] => [
    { id: `${id}-bord`, type: 'line', ...tuiles, 'source-layer': 'transportation', minzoom, filter: classe(...classes), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': bord, 'line-width': parZoom(...largeur.map((v, i) => (i % 2 ? v + 1.4 : v))) } },
    { id, type: 'line', ...tuiles, 'source-layer': 'transportation', minzoom, filter: classe(...classes), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': couleur, 'line-width': parZoom(...largeur) } },
  ];
  const lieu = (id: string, classes: string[], minzoom: number, maxzoom: number, taille: number[], gras = false): LayerSpecification => ({
    id, type: 'symbol', ...tuiles, 'source-layer': 'place', minzoom, maxzoom, filter: classe(...classes),
    layout: { 'text-field': NOM, 'text-font': [gras ? 'Noto Sans Bold' : 'Noto Sans Regular'], 'text-size': parZoom(...taille), 'text-max-width': 8, 'symbol-sort-key': ['coalesce', ['get', 'rank'], 99] },
    paint: { 'text-color': c.texte, 'text-halo-color': c.halo, 'text-halo-width': 1.4 },
  });
  const [petites, moyennes, grandes, autoroutes] = [
    route('rue', ['minor', 'service'], 13, [13, 0.6, 15, 3.5, 18, 16], c.route, c.bord),
    route('route', ['secondary', 'tertiary'], 10, [10, 0.6, 14, 4, 18, 20], c.route, c.bord),
    route('nationale', ['primary', 'trunk'], 7, [7, 0.6, 14, 5, 18, 24], c.grande, c.bordGrande),
    route('autoroute', ['motorway'], 5, [5, 0.6, 14, 6, 18, 26], c.grande, c.bordGrande),
  ];

  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      fond: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
      departements: { type: 'geojson', data: points.departements },
      bureaux: { type: 'geojson', data: points.bureaux, cluster: true, clusterRadius: 38, clusterMaxZoom: 12 },
      choisi: { type: 'geojson', data: points.choisi },
    },
    layers: [
      { id: 'sol', type: 'background', paint: { 'background-color': c.sol } },
      fond('bois', 'landcover', c.bois, classe('wood')),
      // protected areas are old town centres as often as nature: left out
      fond('parc', 'park', c.parc, ['!=', ['get', 'class'], 'protected_area'], 9),
      fond('herbe', 'landcover', c.parc, classe('grass'), 11),
      fond('eau', 'water', c.eau),
      { id: 'riviere', type: 'line', ...tuiles, 'source-layer': 'waterway', minzoom: 8, paint: { 'line-color': c.eau, 'line-width': parZoom(8, 0.6, 14, 2.5, 18, 8) } },
      fond('bati', 'building', c.bati, undefined, 14),
      { id: 'sentier', type: 'line', ...tuiles, 'source-layer': 'transportation', minzoom: 15, filter: classe('path'), paint: { 'line-color': c.rail, 'line-width': 1.2, 'line-dasharray': [2, 1.5] } },
      { id: 'rail', type: 'line', ...tuiles, 'source-layer': 'transportation', minzoom: 11, filter: classe('rail', 'transit'), paint: { 'line-color': c.rail, 'line-width': parZoom(11, 0.6, 16, 2) } },
      // All the edges first: crossings stay open
      petites[0], moyennes[0], grandes[0], autoroutes[0], petites[1], moyennes[1], grandes[1], autoroutes[1],
      { id: 'departement', type: 'line', ...tuiles, 'source-layer': 'boundary', minzoom: 5, filter: ['all', ['in', ['get', 'admin_level'], ['literal', [4, 6]]], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': c.limite, 'line-width': 0.8, 'line-opacity': 0.55, 'line-dasharray': [3, 2] } },
      { id: 'pays', type: 'line', ...tuiles, 'source-layer': 'boundary', filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': c.limite, 'line-width': parZoom(3, 1, 10, 2.5) } },
      { id: 'nom-rue', type: 'symbol', ...tuiles, 'source-layer': 'transportation_name', minzoom: 13.5, filter: classe('primary', 'secondary', 'tertiary', 'minor', 'trunk'), layout: { 'symbol-placement': 'line', 'text-field': NOM, 'text-font': ['Noto Sans Regular'], 'text-size': parZoom(13, 10, 17, 13) }, paint: { 'text-color': c.doux, 'text-halo-color': c.halo, 'text-halo-width': 1.4 } },
      { id: 'nom-eau', type: 'symbol', ...tuiles, 'source-layer': 'water_name', minzoom: 3, layout: { 'text-field': NOM, 'text-font': ['Noto Sans Italic'], 'text-size': 11, 'text-max-width': 6 }, paint: { 'text-color': c.eauTexte, 'text-halo-color': c.eau, 'text-halo-width': 1 } },
      lieu('quartier', ['suburb', 'neighbourhood', 'quarter', 'hamlet'], 13, 17, [13, 10.5, 16, 13]),
      lieu('village', ['village'], 10.5, 16, [10, 10.5, 15, 14]),
      lieu('petite-ville', ['town'], 8, 16, [8, 11, 14, 16]),
      lieu('ville', ['city'], 4, 14, [4, 10.5, 10, 17], true),
      { ...lieu('nom-pays', ['country'], 2, 5.5, [3, 10, 6, 15], true), filter: ['all', ['==', ['get', 'class'], 'country'], ['<=', ['get', 'rank'], 2], ['!=', ['get', 'iso_a2'], 'FR']] } as LayerSpecification,

      // Points
      { id: 'dep', type: 'circle', source: 'departements', maxzoom: ZOOM_BUREAUX, paint: { 'circle-color': c.bulle, 'circle-stroke-color': c.trait, 'circle-stroke-width': 1.5, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, ['interpolate', ['linear'], ['get', 'n'], 100, 3, 2600, 7], 5.5, ['interpolate', ['linear'], ['get', 'n'], 100, 12, 2600, 19], 8, ['interpolate', ['linear'], ['get', 'n'], 100, 17, 2600, 26]] } },
      { id: 'dep-nombre', type: 'symbol', source: 'departements', minzoom: 5.5, maxzoom: ZOOM_BUREAUX, layout: { 'text-field': ['get', 'texte'], 'text-font': ['Noto Sans Bold'], 'text-size': 11, 'text-allow-overlap': true }, paint: { 'text-color': c.surBulle } },
      { id: 'groupe', type: 'circle', source: 'bureaux', minzoom: ZOOM_BUREAUX, filter: ['has', 'point_count'], paint: { 'circle-color': c.bulle, 'circle-stroke-color': c.trait, 'circle-stroke-width': 1.5, 'circle-radius': ['step', ['get', 'point_count'], 13, 10, 16, 50, 20] } },
      { id: 'groupe-nombre', type: 'symbol', source: 'bureaux', minzoom: ZOOM_BUREAUX, filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-allow-overlap': true }, paint: { 'text-color': c.surBulle } },
      { id: 'bureau', type: 'symbol', source: 'bureaux', minzoom: ZOOM_BUREAUX, filter: ['!', ['has', 'point_count']],
        layout: { 'icon-image': 'epingle', 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'icon-size': parZoom(8, 0.7, 14, 1), 'text-field': ['step', ['zoom'], '', 13.5, ['get', 'nom']], 'text-font': ['Noto Sans Bold'], 'text-size': 11, 'text-anchor': 'top', 'text-offset': [0, 0.2], 'text-max-width': 9, 'text-optional': true },
        paint: { 'text-color': c.texte, 'text-halo-color': c.halo, 'text-halo-width': 1.6 } },
      { id: 'choisi', type: 'symbol', source: 'choisi', layout: { 'icon-image': 'epingle', 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'icon-size': 1.5 } },
    ],
  };
}

/** The pin, drawn in the colours of the theme. */
export function epingle(sombre: boolean): Promise<HTMLImageElement> {
  const c = sombre ? SOMBRE : CLAIR;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="64" viewBox="0 0 26 32"><path d="M13 31C13 31 24 20.4 24 12.4A11 11 0 0 0 2 12.4C2 20.4 13 31 13 31Z" fill="${c.point}" stroke="${c.trait}" stroke-width="1.8"/><circle cx="13" cy="12.4" r="4.2" fill="${c.trait}"/></svg>`;
  return new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = ko;
    img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  });
}
