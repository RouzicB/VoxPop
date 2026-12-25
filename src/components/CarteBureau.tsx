'use client';
// Mon vote, step 4: a real map with the polling stations of France. It moves with the mouse or a finger.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Point } from 'geojson';
import type { GeoJSONSource, Map as Carte, MapMouseEvent } from 'maplibre-gl';
import { Icon } from './icons/Icon';
import { Bouton, Champ } from './ui';
import { useStore } from '../state/store';
import { ZOOM_BUREAUX, bureauxDans, chercherAdresse, collection, departements, enPoints, epingle, metres, styleCarte, type Bureau, type Points } from '../lib/carte';
import imgEcole from '../assets/img/ecole-jules-ferry.webp';

const FRANCE: [number, number, number, number] = [-5.2, 41.6, 9.4, 51.1];
const VIDE = collection([]);

export function CarteBureau() {
  const sombre = useStore().prefs.theme === 'sombre';
  const boite = useRef<HTMLDivElement>(null);
  const champ = useRef<HTMLInputElement>(null);
  const carte = useRef<Carte>(null);
  const points = useRef<{ departements: Points; bureaux: Points; choisi: Points }>({ departements: VIDE, bureaux: VIDE, choisi: VIDE });
  const connus = useRef(new Map<string, Bureau>());
  const theme = useRef(sombre);
  const [choisi, setChoisi] = useState<Bureau | null>(null);
  const [message, setMessage] = useState<'introuvable' | 'panne' | 'autour' | 'sans-carte' | null>(null);

  const montrer = (cle: 'departements' | 'bureaux' | 'choisi', p: Points) => {
    points.current[cle] = p;
    carte.current?.getSource<GeoJSONSource>(cle)?.setData(p);
  };
  const choisir = (b: Bureau | null) => {
    setChoisi(b);
    montrer('choisi', b ? enPoints([b]) : VIDE);
  };

  /** Asks for the departments in view, and returns the stations known there. */
  const charger = async (c: Carte) => {
    if (c.getZoom() < ZOOM_BUREAUX - 0.5) return [];
    const v = c.getBounds();
    const l = await bureauxDans(v.getWest(), v.getSouth(), v.getEast(), v.getNorth());
    const avant = connus.current.size;
    for (const b of l) connus.current.set(b.id, b);
    if (connus.current.size > avant) montrer('bureaux', enPoints([...connus.current.values()]));
    return l;
  };

  // The library is heavy: it is only asked for when the step comes near the screen
  useEffect(() => {
    const el = boite.current!;
    let fini = false;
    const ouvrir = async () => {
      const { Map: CarteML, setWorkerUrl } = await import('maplibre-gl');
      if (fini) return;
      setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).href);
      const c = new CarteML({
        container: el,
        style: styleCarte(theme.current, points.current),
        bounds: FRANCE,
        fitBoundsOptions: { padding: 8 },
        minZoom: 3,
        maxZoom: 18,
        renderWorldCopies: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: false, // written under the map
        locale: { 'Map.Title': 'Carte des bureaux de vote' },
      });
      carte.current = c;
      c.touchZoomRotate.disableRotation();
      c.keyboard.disableRotation();
      c.setMissingStyleImageResolver(async (id) => {
        const img = await epingle(theme.current);
        if (!fini && id === 'epingle' && !c.hasImage(id)) c.addImage(id, img, { pixelRatio: 2 });
      });
      // Points that arrived before the style was ready would be lost
      c.on('style.load', () => { for (const cle of ['departements', 'bureaux', 'choisi'] as const) montrer(cle, points.current[cle]); });
      c.on('moveend', () => void charger(c).catch(() => {}));
      const sous = (e: MapMouseEvent) => {
        const m = 6; // easier to touch
        return c.queryRenderedFeatures([[e.point.x - m, e.point.y - m], [e.point.x + m, e.point.y + m]], { layers: ['bureau', 'groupe', 'dep'] })[0];
      };
      c.on('mousemove', (e) => { c.getCanvas().style.cursor = sous(e) ? 'pointer' : ''; });
      c.on('click', async (e) => {
        const f = sous(e);
        if (!f) return;
        const centre = (f.geometry as Point).coordinates as [number, number];
        if (f.layer.id === 'dep') c.easeTo({ center: centre, zoom: ZOOM_BUREAUX + 1 });
        else if (f.layer.id === 'groupe') c.easeTo({ center: centre, zoom: await c.getSource<GeoJSONSource>('bureaux')!.getClusterExpansionZoom(f.properties.cluster_id) + 0.2 });
        else { setMessage(null); choisir(connus.current.get(f.properties.id) ?? null); }
      });
      montrer('departements', await departements());
    };
    const vue = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      vue.disconnect();
      ouvrir().catch(() => { if (!fini) setMessage('sans-carte'); });
    }, { rootMargin: '300px' });
    vue.observe(el);
    return () => {
      fini = true;
      vue.disconnect();
      carte.current?.remove();
      carte.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (theme.current === sombre) return;
    theme.current = sombre;
    const c = carte.current;
    if (!c) return;
    c.setStyle(styleCarte(sombre, points.current), { diff: false });
  }, [sombre]);

  const chercher = async (e: FormEvent) => {
    e.preventDefault();
    const q = champ.current!.value.trim();
    if (!q) return champ.current!.focus();
    champ.current!.blur(); // closes the keyboard of a phone, which would hide the map
    const c = carte.current;
    try {
      const a = await chercherAdresse(q);
      choisir(null);
      if (!a) return setMessage('introuvable');
      if (!c) return;
      setMessage('autour');
      c.once('moveend', async () => {
        const l = await charger(c).catch(() => []);
        // The address copied from the voter card is the one of the station: it is selected right away
        const [b] = l.filter((x) => !x.approx && metres(x.pos, a.pos) < 45).sort((x, y) => metres(x.pos, a.pos) - metres(y.pos, a.pos));
        if (b && a.precise) { setMessage(null); choisir(b); }
      });
      c.flyTo({ center: a.pos, zoom: a.zoom, speed: 2.2 });
    } catch {
      setMessage('panne');
    }
  };

  const [titre, texte] = {
    introuvable: ['Adresse introuvable', 'Ajoute la ville ou le code postal, puis réessaie.'],
    panne: ['La recherche ne répond pas', 'Déplace la carte jusqu’à ta ville, ou réessaie plus tard.'],
    autour: ['Touche un point pour voir le bureau', 'Le tien n’est pas toujours le plus proche : son numéro est sur ta carte.'],
    'sans-carte': ['La carte ne s’affiche pas ici', 'Le site officiel te donne l’adresse de ton bureau.'],
    rien: ['Pas ta carte sous la main ?', 'Le site officiel te donne l’adresse.'],
  }[message ?? 'rien'];

  return (
    <>
      <form className="bureau__form" onSubmit={chercher}>
        <Champ ref={champ} icone="search" type="text" name="adresse" autoComplete="off" enterKeyHint="search" placeholder="Une adresse ou une ville" aria-label="Adresse ou ville où chercher un bureau de vote" />
        <Bouton type="submit">Chercher</Bouton>
      </form>

      <div className="carte-bureau">
        <div ref={boite} className="carte-bureau__carte" />
        <p className="carte-bureau__sources">
          <a href="https://www.data.gouv.fr/datasets/bureaux-de-vote-et-adresses-de-leurs-electeurs" target="_blank" rel="noopener noreferrer">Insee 2022</a>, <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> © <a href="https://openmaptiles.org" target="_blank" rel="noopener noreferrer">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>
        </p>
      </div>

      <div className="bureau" aria-live="polite">
        {choisi ? (
          <>
            <span className="pastille teinte-moutarde"><Icon name="map-pin" size={18} /></span>
            <div>
              <strong>{choisi.nom}</strong>
              <p>{choisi.approx ? `${choisi.ville}, adresse exacte sur ta carte électorale` : [choisi.rue, choisi.ville].filter(Boolean).join(', ')}</p>
              <p>{/\D/.test(choisi.numeros) ? 'Bureaux' : 'Bureau'} {choisi.numeros}</p>
            </div>
            <Bouton taille="sm" variante="contour" iconeFin="external-link" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(choisi.rue && !choisi.approx ? `${choisi.rue}, ${choisi.ville}` : choisi.pos.toReversed().join(','))}`}>Itinéraire</Bouton>
          </>
        ) : (
          <>
            <img src={imgEcole.src} alt="" loading="lazy" width={36} height={36} />
            <div>
              <strong>{titre}</strong>
              <p>{texte}</p>
            </div>
            <Bouton taille="sm" variante="contour" iconeFin="external-link" href="https://www.service-public.fr/particuliers/vosdroits/services-en-ligne-et-formulaires/ISE">Trouver mon bureau</Bouton>
          </>
        )}
      </div>
    </>
  );
}
