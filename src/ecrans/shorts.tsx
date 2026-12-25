'use client';
// D21 / M36 · Shorts. One native scroller, one screen per short: the finger moves the pictures directly, so the slide
// is always there and never waits for JavaScript. Three players are used in turn, whatever the number of shorts.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon } from '../components/icons/Icon';
import { Bouton, Feuille } from '../components/ui';
import { SautVideo } from '../components/SautVideo';
import { Volume } from '../components/Volume';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { revenir } from '../lib/mouvement';
import { cx, partager } from '../lib/utils';
import { useSauts, useTape } from '../lib/lecture';
import { useVersionVideo } from '../lib/videos';
import { SHORTS, dureeLongue, type Short } from '../data/comprendre';
import { sousTitres } from '../data/sousTitres';

const N = SHORTS.length;
/** The list repeats, so that every short has a next and a previous one. A visit starts in the middle. */
const TOURS = 20;
const MILIEU = (TOURS / 2) * N;
const shortA = (i: number) => SHORTS[((i % N) + N) % N];
const rangDe = (chemin: string) => Math.max(0, SHORTS.findIndex((s) => chemin === `/shorts/${s.id}`));

type Lecteurs = RefObject<(HTMLVideoElement | null)[]>;

export function Shorts() {
  const chemin = usePathname();
  const router = useRouter();
  const { prefs, setPref } = useStore();
  const [pos, setPos] = useState(() => MILIEU + rangDe(chemin));
  const s = shortA(pos);
  // On the server only the first short exists; the scroller appears around it before the first picture
  const [pret, setPret] = useState(false);
  const [lecture, setLecture] = useState(false);
  const [erreur, setErreur] = useState(false);
  const [sources, setSources] = useState(false);
  // Started by the page, not by a tap: no big play button over the picture
  const [auto, setAuto] = useState(true);
  // The browser refused the sound (nothing touched yet on the site): the shorts play muted until a tap
  const [sourdine, setSourdine] = useState(false);
  // Places whose film may load, and places whose film has started: before that, the picture stays
  const [charges, setCharges] = useState<number[]>([pos]);
  const [vus, setVus] = useState<number[]>([]);

  const defil = useRef<HTMLDivElement>(null);
  const videos: Lecteurs = useRef([]);
  const version = useVersionVideo(prefs);
  const fini = useRef(0);
  const place = useRef({ pos, cible: pos, haut: 0, ecrit: chemin, sonRemis: 0, ouvert: false });
  const media = useCallback(() => videos.current[place.current.pos % 3], []);

  /* ---------- Moving ---------- */

  useLayoutEffect(() => setPret(true), []);
  useLayoutEffect(() => {
    const el = defil.current;
    if (!pret || !el) return;
    const caler = () => {
      place.current.haut = el.clientHeight;
      el.scrollTop = place.current.pos * el.clientHeight;
    };
    caler();
    // The screen turns, or the bars of the browser come and go: same short, new height
    const o = new ResizeObserver(() => { if (el.clientHeight !== place.current.haut) caler(); });
    o.observe(el);
    return () => o.disconnect();
  }, [pret]);

  const allerA = useCallback((i: number) => {
    const el = defil.current;
    if (!el) return;
    place.current.cible = i;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ top: i * el.clientHeight, behavior: calme ? 'instant' : 'smooth' });
  }, []);
  const aller = useCallback((delta: number) => allerA(place.current.cible + delta), [allerA]);

  /** The scroll has stopped: the address follows. */
  const poser = useCallback(() => {
    const p = place.current;
    p.cible = p.pos;
    const { id, titre } = shortA(p.pos);
    if (window.location.pathname !== `/shorts/${id}` && window.location.pathname.startsWith('/shorts')) {
      p.ecrit = `/shorts/${id}`;
      window.history.replaceState(null, '', p.ecrit);
      document.title = `${titre} — VoxPop`;
    }
  }, []);

  const surDefil = () => {
    const el = defil.current!;
    const p = place.current;
    if (el.clientHeight !== p.haut) return; // new height: the observer puts the short back in place
    window.clearTimeout(fini.current);
    fini.current = window.setTimeout(poser, 140);
    const i = Math.round(el.scrollTop / p.haut);
    if (i === p.pos) return;
    p.pos = i;
    setPos(i);
    setCharges((c) => [...c.filter((x) => Math.abs(x - i) < 2 && x !== i), i]);
    setVus((v) => v.filter((x) => Math.abs(x - i) < 2));
    setLecture(false);
    setErreur(false);
    setAuto(true);
    if (p.ouvert) setSourdine(false);
  };
  useEffect(() => () => window.clearTimeout(fini.current), []);

  // Another short asked from outside (search)
  useEffect(() => {
    const p = place.current;
    if (chemin === p.ecrit || !chemin.startsWith('/shorts')) return;
    p.ecrit = chemin;
    const d = rangDe(chemin) - (p.pos % N);
    if (d) allerA(p.pos + d);
  }, [chemin, allerA]);

  // The pictures of the neighbours are ready before the slide
  useEffect(() => {
    for (const d of [1, -1, 2]) new Image().src = shortA(pos + d).image;
  }, [pos]);

  /* ---------- Playing ---------- */

  useEffect(() => {
    videos.current.forEach((v) => {
      if (!v) return;
      v.volume = prefs.volume;
      v.muted = prefs.muet || sourdine;
    });
  }, [prefs.volume, prefs.muet, sourdine]);

  // Each short starts on its own when it arrives, then plays in a loop
  useEffect(() => {
    const m = media();
    videos.current.forEach((v) => v !== m && v?.pause());
    if (!pret || !m) return;
    const lancer = () => {
      const sansSon = m.muted;
      m.play().catch((e: DOMException) => {
        if (media() !== m || e.name === 'AbortError') return;
        if (e.name !== 'NotAllowedError') return setErreur(true);
        if (sansSon) return setAuto(false); // not even muted: the play button stays
        // Meanwhile the saved settings may have muted it already
        if (!m.muted) { m.muted = true; setSourdine(true); }
        lancer();
      });
    };
    if (m.readyState) m.currentTime = 0;
    lancer();
  }, [pos, version, pret, media]);

  // Once this film can play to its end, the next one gets ready, except when saving data
  useEffect(() => {
    const m = media();
    if (!pret || !m || version === '-480.mp4') return;
    let attente = 0;
    const suivant = () => { attente = window.setTimeout(() => setCharges((c) => (c.includes(pos + 1) ? c : [...c, pos + 1])), 400); };
    if (m.readyState === m.HAVE_ENOUGH_DATA) suivant();
    else m.addEventListener('canplaythrough', suivant, { once: true });
    return () => { window.clearTimeout(attente); m.removeEventListener('canplaythrough', suivant); };
  }, [pos, version, pret, media]);

  const avancer = useCallback((secondes: number) => {
    const m = media();
    if (m?.readyState) m.currentTime = Math.min(m.duration || 0, Math.max(0, m.currentTime + secondes));
  }, [media]);
  const { saut, sauter } = useSauts(avancer);

  const lire = useCallback(() => {
    const m = media();
    if (!m || Date.now() - place.current.sonRemis < 500) return; // this tap has just brought the sound back
    setAuto(false);
    if (!m.paused) return m.pause();
    setErreur(false);
    if (m.error) m.load();
    m.play().catch((e: DOMException) => { if (e.name !== 'AbortError') setErreur(true); });
  }, [media]);

  const remettreSon = () => {
    if (!sourdine) return;
    const m = media();
    if (m) m.muted = prefs.muet; // at once: an iPhone wants it during the tap itself
    setSourdine(false);
  };
  const toucher = (e: React.MouseEvent<HTMLElement>) => {
    if (!sourdine || !lecture) return taper(e);
    remettreSon();
    // The second tap of a double tap must not pause the short
    if ((e.nativeEvent as PointerEvent).pointerType !== 'mouse') place.current.sonRemis = Date.now();
  };
  const taper = useTape({ enLecture: lecture, simple: lire, double: sauter });

  // An iPhone gives sound only to a player opened by a tap: the first one, anywhere, opens the three of them
  useEffect(() => {
    const ouvrir = () => {
      if (place.current.ouvert) return;
      place.current.ouvert = true;
      videos.current.forEach((v) => { if (v && v !== media()) v.load(); });
    };
    window.addEventListener('click', ouvrir, true);
    window.addEventListener('keydown', ouvrir, true);
    return () => { window.removeEventListener('click', ouvrir, true); window.removeEventListener('keydown', ouvrir, true); };
  }, [media]);

  /* ---------- Keyboard and wheel ---------- */

  useEffect(() => {
    const dialogue = () => document.querySelector('[role="dialog"]');
    const onKey = (e: KeyboardEvent) => {
      if (dialogue() || e.defaultPrevented) return; // Escape has just closed a dialog
      // On the volume bar, the arrows change the volume
      if ((e.target as Element).closest?.('input') && e.key !== 'Escape') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); aller(1); }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); aller(-1); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sauter(e.key === 'ArrowRight' ? 1 : -1); }
      if (e.key === ' ' && !(e.target as Element).closest?.('button, a')) { e.preventDefault(); lire(); }
      if (e.key === 'Escape') revenir(router, '/comprendre');
    };
    let dernier = 0;
    let change = 0;
    const onWheel = (e: WheelEvent) => {
      if (dialogue() || e.ctrlKey) return;
      e.preventDefault();
      if (Math.abs(e.deltaY) < 8) return;
      // One gesture (trackpad momentum included) moves by one short
      const now = Date.now();
      const nouveau = now - dernier > 160;
      dernier = now;
      if (!nouveau || now - change < 500) return;
      change = now;
      aller(e.deltaY > 0 ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('wheel', onWheel); };
  }, [aller, lire, sauter, router]);

  const suivants = [1, 2, 3, 4].map((k) => pos + k);

  return (
    <div className="shorts">
      <button type="button" className="shorts__fermer" onClick={() => revenir(router, '/comprendre')} aria-label="Fermer les shorts">
        <Icon name="x" size={22} color="#fffbf5" />
      </button>
      <div className="shorts__scene">
        <div className="shorts__lecteur">
          <div ref={defil} className={cx('shorts__defil', pret && 'shorts__defil--pret')} onScroll={surDefil} tabIndex={-1}>
            {pret && Array.from({ length: N * TOURS }, (_, i) => <span key={i} className="shorts__cran" style={{ top: `${i * 100}%` }} aria-hidden />)}
            {[0, 1, 2].map((k) => {
              const i = pos + ((k - (pos % 3) + 4) % 3) - 1; // the place that this player has around the current one
              const x = shortA(i);
              const actif = i === pos;
              return (
                <div key={k} className="shorts__diapo" style={{ top: `${(pret ? i : i - pos) * 100}%` }} aria-hidden={!actif || undefined} inert={!actif}>
                  <div className="shorts__film" onClick={toucher}>
                    <img src={x.image} alt="" />
                    <video
                      ref={(v) => { videos.current[k] = v; }}
                      className={cx((prefs.audioSeul || !vus.includes(i)) && 'shorts__video--cachee')}
                      src={pret && charges.includes(i) ? `/videos/shorts/${x.id}${version}` : undefined}
                      preload="auto"
                      playsInline
                      loop
                      muted={prefs.muet || sourdine}
                      aria-hidden
                      tabIndex={-1}
                      onPlaying={() => setVus((v) => (v.includes(i) ? v : [...v, i]))}
                      onPlay={() => actif && setLecture(true)}
                      onPause={() => actif && setLecture(false)}
                      onError={() => { if (actif) { setLecture(false); setErreur(true); } }}
                    />
                  </div>
                  <span className="shorts__voile" aria-hidden />
                  <div className="shorts__infos">
                    {actif && (erreur
                      ? <p className="shorts__st" role="alert">La vidéo n’a pas pu être chargée. Vérifie ta connexion, puis réessaie.</p>
                      : prefs.sousTitres && <SousTitre key={i} short={x} videos={videos} k={k} />)}
                    <p className="shorts__auteur">
                      <span className="auteur__vp" aria-hidden>VP</span>
                      VoxPop Décryptage <Icon name="badge-check" size={14} color="#fffbf5" fill="var(--palette-petrole)" />
                      <span className="shorts__tag">{x.tag}</span>
                    </p>
                    {actif ? <h1>{x.titre}</h1> : <p className="shorts__titre">{x.titre}</p>}
                    <p className="shorts__desc">{x.description}</p>
                    {x.decryptage && (
                      <Link href={`/decryptages/${x.decryptage}`} className="shorts__lien">Voir le décryptage complet <Icon name="arrow-right" size={16} /></Link>
                    )}
                  </div>
                  <Actions short={x} className="mobile-only" onSources={() => setSources(true)} />
                </div>
              );
            })}
          </div>
          <Progres key={pos} videos={videos} k={pos % 3} />
          <div className="shorts__ctrl">
            <button type="button" onClick={lire} aria-label={lecture ? 'Pause' : 'Lecture'}><Icon name={lecture ? 'pause' : 'play'} size={20} color="#fffbf5" fill={lecture ? 'none' : '#fffbf5'} /></button>
            <Volume className="volume--pastille" sourdine={sourdine} onSon={remettreSon} />
            <button type="button" onClick={() => setPref('sousTitres', !prefs.sousTitres)} aria-label="Sous-titres" aria-pressed={prefs.sousTitres}><Icon name="captions" size={20} color="#fffbf5" fill={prefs.sousTitres ? 'var(--palette-moutarde)' : 'none'} /></button>
          </div>
          {sourdine && lecture && (
            <button type="button" className="shorts__son" onClick={remettreSon}><Icon name="volume-x" size={18} color="#fffbf5" fill="none" /> Activer le son</button>
          )}
          <button type="button" className={cx('shorts__centre', lecture && 'shorts__centre--lecture', auto && !erreur && 'shorts__centre--auto')} onClick={lire} aria-label={lecture ? 'Pause' : 'Lecture'}>
            <Icon name={lecture ? 'pause' : 'play'} size={30} color="#fffbf5" fill={lecture ? 'none' : '#fffbf5'} />
          </button>
          <SautVideo saut={saut} />
        </div>
        <Actions short={s} className="desktop-only" onSources={() => setSources(true)} />
      </div>
      <aside className="shorts__cote desktop-only">
        <div className="shorts__nav">
          <button type="button" onClick={() => aller(-1)} aria-label="Short précédent"><Icon name="arrow-up" size={22} /></button>
          <button type="button" onClick={() => aller(1)} aria-label="Short suivant"><Icon name="arrow-up" size={22} style={{ transform: 'rotate(180deg)' }} /></button>
          <p>Au clavier&nbsp;: ↑ ↓<br />± 5 secondes&nbsp;: ← →</p>
        </div>
        <h2 className="sous-titre">À suivre</h2>
        <ul className="shorts__suivants">
          {suivants.map((i) => {
            const x = shortA(i);
            return (
              <li key={x.id}>
                <Link
                  href={`/shorts/${x.id}`}
                  onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); allerA(i); }}
                >
                  <img src={x.image} alt="" loading="lazy" />
                  <span><strong>{x.titre}</strong><span>{x.tag}, {dureeLongue(x.duree)}</span></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </aside>
      <Feuille ouvert={sources} onClose={() => setSources(false)} surTitre="Shorts" surIcone="library" titre="Sources" pied={<Bouton pleine onClick={() => setSources(false)}>Compris</Bouton>}>
        <p>{s.sources}</p>
        <p className="feuille__note">Chaque vidéo cite ses sources officielles. Une erreur ? Signale-la depuis le décryptage complet.</p>
      </Feuille>
    </div>
  );
}

function Actions({ short, className, onSources }: { short: Short; className: string; onSources: () => void }) {
  const { utile, basculer, enregistres } = useStore();
  const { toast } = useUI();
  const chemin = `/shorts/${short.id}`;
  const estUtile = utile.includes(short.id);
  const garde = enregistres.includes(chemin);
  return (
    <ul className={cx('shorts__actions', className)}>
      <li>
        <button type="button" aria-pressed={estUtile} onClick={() => basculer('utile', short.id)}>
          <span><Icon name="thumbs-up" size={22} fill={estUtile ? 'var(--palette-moutarde)' : 'none'} /></span>Utile
        </button>
      </li>
      <li><button type="button" onClick={onSources}><span><Icon name="library" size={22} /></span>Sources</button></li>
      <li>
        <button type="button" onClick={async () => { const r = await partager(short.titre); if (r === 'copie') toast('Lien copié', 'link'); }}>
          <span><Icon name="share-2" size={22} /></span>Partager
        </button>
      </li>
      <li>
        <button type="button" aria-pressed={garde} onClick={() => toast(basculer('enregistres', chemin) ? 'Gardé dans Mon vote' : 'Retiré de Mon vote', 'bookmark')}>
          <span><Icon name="bookmark" size={22} fill={garde ? 'var(--palette-moutarde)' : 'none'} /></span>Garder
        </button>
      </li>
    </ul>
  );
}

/* What follows the playback is drawn apart: the rest of the page rests while a short plays. */

function useTemps(videos: Lecteurs, k: number, suivre: (v: HTMLVideoElement) => void) {
  const f = useRef(suivre);
  useEffect(() => {
    const v = videos.current[k];
    if (!v) return;
    const maj = () => f.current(v);
    v.addEventListener('timeupdate', maj);
    return () => v.removeEventListener('timeupdate', maj);
  }, [videos, k]);
}

function SousTitre({ short, videos, k }: { short: Short; videos: Lecteurs; k: number }) {
  const textes = useMemo(() => sousTitres('shorts', short.id), [short.id]);
  const [texte, setTexte] = useState(textes[0]?.texte);
  useTemps(videos, k, (v) => setTexte(textes.findLast((l) => l.t <= v.currentTime)?.texte ?? textes[0]?.texte));
  return texte ? <p className="shorts__st">{texte.replace(/-(?=\S)/g, '-\u2060')}</p> : null;
}

function Progres({ videos, k }: { videos: Lecteurs; k: number }) {
  const barre = useRef<HTMLSpanElement>(null);
  useTemps(videos, k, (v) => {
    if (!barre.current || !v.duration) return;
    barre.current.style.transition = v.currentTime < 0.5 ? 'none' : '';
    barre.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
  });
  return <div className="shorts__progres" aria-hidden><span ref={barre} /></div>;
}
