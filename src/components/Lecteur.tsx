// UI/Lecteur vidéo. Nothing starts on its own here (eco-design): playback begins on a tap, on the player or on a chapter. Only the shorts do.
// Audio only, subtitles and quality follow the reading settings.
// With `source`, a real file is played (décryptages). Without it (debates), playback is simulated.
import { useCallback, useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons/Icon';
import { SautVideo } from './SautVideo';
import { Volume, useVolume } from './Volume';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { cx, horloge, nombre } from '../lib/utils';
import { useFichierVideo } from '../lib/videos';
import { toucheReservee, usePleinEcran, useSauts, useTape } from '../lib/lecture';
import fondAudio from '../assets/motifs/lecteur-audio.svg';

type Props = {
  titre: string;
  /** Path of the files without extension, e.g. /videos/decryptages/second-tour */
  source?: string;
  image?: string;
  duree: number;
  sousTitres: { t: number; texte: string }[] | string;
  chapitres?: number[];
  debut?: number;
  direct?: { spectateurs: number; horloge: number };
  parle?: string;
  onTemps?: (t: number) => void;
  onLecture?: (enCours: boolean) => void;
  temps?: number; // controlled seek
  className?: string;
  enTete?: ReactNode;
  vertical?: boolean;
};

export function Lecteur({ titre, source, image, duree, sousTitres, chapitres = [], debut = 0, direct, parle, onTemps, onLecture, temps, className, enTete, vertical }: Props) {
  const { prefs, setPref } = useStore();
  const { ouvrir } = useUI();
  const [t, setT] = useState(direct ? direct.horloge : debut);
  const [lecture, setLecture] = useState(false);
  const [entame, setEntame] = useState(false); // the poster stays until the first tap
  const [erreur, setErreur] = useState(false);
  const boite = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLVideoElement>(null);
  const reprise = useRef<{ t: number; lecture: boolean } | null>(null);
  const fichier = useFichierVideo(source, prefs);
  useVolume(media);

  const allerA = useCallback((x: number) => {
    setT(x);
    const m = media.current;
    if (!m) return;
    // Nothing is loaded before the first tap: keep the position for later
    if (m.readyState) m.currentTime = x;
    else reprise.current = { t: x, lecture: reprise.current?.lecture ?? false };
  }, []);

  const lire = useCallback(() => {
    const m = media.current;
    if (!m) return;
    setEntame(true);
    setErreur(false);
    if (m.error) m.load();
    m.play().catch((e: DOMException) => { if (e.name !== 'AbortError') setErreur(true); });
  }, []);

  // A chapter was chosen next to the player: go there, play, and bring the player back into view
  useEffect(() => {
    if (temps === undefined) return;
    allerA(temps);
    lire();
    boite.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [temps, allerA, lire]);

  // Audio only or data saving turned on or off while watching: same position in the other file
  const precedent = useRef(fichier);
  useEffect(() => {
    const m = media.current;
    if (!m || precedent.current === fichier) return;
    precedent.current = fichier;
    if (!entame) return;
    reprise.current = { t, lecture };
    setErreur(false);
    m.load();
    if (lecture) m.play().catch(() => setLecture(false));
  }, [fichier]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (source || !lecture) return;
    const id = window.setInterval(() => {
      setT((x) => {
        if (!direct && x + 1 >= duree) {
          setLecture(false);
          return duree;
        }
        return x + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [source, lecture, duree, direct]);

  useEffect(() => { onTemps?.(t); }, [t, onTemps]);
  useEffect(() => { onLecture?.(lecture); }, [lecture, onLecture]);

  const st = typeof sousTitres === 'string' ? sousTitres : [...sousTitres].reverse().find((s) => s.t <= t)?.texte ?? sousTitres[0]?.texte;
  const progres = direct ? 1 : Math.min(1, t / duree);

  const basculer = () => {
    const m = media.current;
    if (!m) return setLecture((l) => !l);
    if (!m.paused) return m.pause();
    if (m.readyState && t >= duree) m.currentTime = 0;
    lire();
  };

  // Double tap on a phone, arrows on a keyboard
  const avancer = useCallback((s: number) => {
    const m = media.current;
    const depuis = m?.readyState ? m.currentTime : reprise.current?.t ?? t;
    allerA(Math.min(duree, Math.max(0, depuis + s)));
  }, [allerA, duree, t]);
  const { saut, sauter } = useSauts(avancer);
  const { plein, possible, basculer: basculerPlein } = usePleinEcran(boite, media, typeof sousTitres === 'string' ? undefined : sousTitres, duree);

  // Full screen: the buttons leave after a moment without any move
  const [calme, setCalme] = useState(false);
  const etaitCalme = useRef(false);
  const cacher = plein && lecture;
  const [suivi, setSuivi] = useState(cacher);
  if (suivi !== cacher) { setSuivi(cacher); setCalme(false); }
  useEffect(() => {
    if (!cacher) return;
    let i = window.setTimeout(() => setCalme(true), 2600);
    const reveiller = (e: Event) => {
      if (e.type === 'pointerdown') etaitCalme.current = Boolean(boite.current?.classList.contains('lecteur--calme'));
      setCalme(false);
      window.clearTimeout(i);
      i = window.setTimeout(() => setCalme(true), 2600);
    };
    const evenements = ['pointermove', 'pointerdown', 'keydown'];
    evenements.forEach((x) => window.addEventListener(x, reveiller, true));
    return () => { window.clearTimeout(i); evenements.forEach((x) => window.removeEventListener(x, reveiller, true)); };
  }, [cacher]);

  const taper = useTape({
    enLecture: lecture,
    simple: () => {
      // The first tap on a bare picture only brings the buttons back
      if (etaitCalme.current && window.matchMedia('(pointer: coarse)').matches) { etaitCalme.current = false; return; }
      basculer();
    },
    double: direct ? undefined : sauter,
  });

  const clavier = useEffectEvent((e: KeyboardEvent) => {
    if (toucheReservee(e)) return;
    if (!direct && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); sauter(e.key === 'ArrowRight' ? 1 : -1); }
    if (e.key.toLowerCase() === 'f' && possible) basculerPlein(prefs.sousTitres);
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => clavier(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      ref={boite}
      className={cx('lecteur', vertical && 'lecteur--vertical', prefs.audioSeul && 'lecteur--audio', calme && cacher && 'lecteur--calme', className)}
      onKeyDown={(e) => {
        if (e.key === ' ' && e.target === e.currentTarget) { e.preventDefault(); basculer(); }
      }}
      tabIndex={0}
      aria-label={`Lecteur : ${titre}`}
    >
      {source && (
        <video
          ref={media}
          className={cx('lecteur__video', (!entame || prefs.audioSeul) && 'lecteur__video--cachee')}
          src={fichier}
          preload={entame ? 'metadata' : 'none'}
          playsInline
          aria-hidden
          tabIndex={-1}
          onPlay={() => setLecture(true)}
          onPause={() => setLecture(false)}
          onEnded={() => { setLecture(false); setT(duree); }}
          onError={() => { setLecture(false); setErreur(true); }}
          onLoadedMetadata={(e) => {
            if (reprise.current) e.currentTarget.currentTime = reprise.current.t;
            reprise.current = null;
          }}
          onTimeUpdate={(e) => { if (!reprise.current) setT(e.currentTarget.currentTime); }}
        />
      )}
      {source && entame && !prefs.audioSeul ? null : prefs.audioSeul ? (
        <div className="lecteur__audio">
          <img src={fondAudio.src} alt="" aria-hidden />
          <div className="lecteur__audio-txt">
            <span className="lecteur__audio-badge"><Icon name="headphones" size={16} /> Audio seul</span>
            {parle && <strong>{parle} parle</strong>}
          </div>
        </div>
      ) : image ? (
        <img className="lecteur__image" src={image} alt="" loading="lazy" decoding="async" />
      ) : (
        <div className="lecteur__image lecteur__image--damier" />
      )}
      <div className={cx('lecteur__voile', source && entame && !prefs.audioSeul && 'lecteur__voile--film')} aria-hidden />

      <div className="lecteur__gestes" onClick={taper} aria-hidden />
      <SautVideo saut={saut} />

      {enTete && <div className="lecteur__entete">{enTete}</div>}
      {direct && !enTete && (
        <div className="lecteur__entete">
          <span className="badge-direct badge-direct--clair"><span className="badge-direct__point" />En direct</span>
          <span className="lecteur__vues"><Icon name="eye" size={14} /> {nombre(direct.spectateurs)}</span>
        </div>
      )}

      <button type="button" className={cx('lecteur__centre', lecture && 'lecteur__centre--lecture')} onClick={basculer} aria-label={lecture ? 'Pause' : 'Lecture'}>
        <Icon name={lecture ? 'pause' : 'play'} size={vertical ? 26 : 22} color="#fffbf5" fill={lecture ? 'none' : '#fffbf5'} />
      </button>

      {erreur ? (
        <p className="lecteur__st" role="alert">La vidéo n’a pas pu être chargée. Vérifie ta connexion, puis réessaie.</p>
      ) : prefs.sousTitres && st && (source ? entame : direct || lecture) && (
        <p className="lecteur__st" aria-live="off">{st}</p>
      )}

      <div className="lecteur__bas">
        <div className="lecteur__ligne">
          <span className="lecteur__temps">
            {direct ? `En direct depuis ${horloge(t)}` : `${horloge(t)} / ${horloge(duree)}`}
          </span>
          {(source ? fichier?.endsWith('-480.mp4') : prefs.qualite === 'economie' && !prefs.audioSeul) && <span className="lecteur__qualite">480p<span> (économie de données)</span></span>}
          <span className="lecteur__ctrl">
            {source && <Volume />}
            <button type="button" onClick={() => setPref('sousTitres', !prefs.sousTitres)} aria-pressed={prefs.sousTitres} aria-label="Sous-titres">
              <Icon name="captions" size={20} color="#fffbf5" fill={prefs.sousTitres ? 'var(--palette-moutarde)' : 'none'} />
            </button>
            <button type="button" onClick={() => setPref('audioSeul', !prefs.audioSeul)} aria-pressed={prefs.audioSeul} aria-label="Audio seul">
              <Icon name="headphones" size={20} color="#fffbf5" fill={prefs.audioSeul ? 'var(--palette-moutarde)' : 'none'} />
            </button>
            <button type="button" className="lecteur__reglages" onClick={() => ouvrir({ type: 'reglages-lecture' })} aria-label="Réglages de lecture">
              <Icon name="sliders-horizontal" size={20} color="#fffbf5" fill="none" />
            </button>
            {possible && (
              <button type="button" onClick={() => basculerPlein(prefs.sousTitres)} aria-label={plein ? 'Quitter le plein écran' : 'Plein écran'}>
                <Icon name={plein ? 'minimize' : 'maximize'} size={20} color="#fffbf5" />
              </button>
            )}
          </span>
        </div>
        <div
          className="lecteur__barre"
          role="slider"
          tabIndex={direct ? -1 : 0}
          aria-label="Position de lecture"
          aria-valuemin={0}
          aria-valuemax={duree}
          aria-valuenow={Math.round(t)}
          aria-valuetext={horloge(t)}
          onClick={(e) => {
            if (direct) return;
            const r = e.currentTarget.getBoundingClientRect();
            allerA(Math.round(((e.clientX - r.left) / r.width) * duree));
          }}
        >
          <span className="lecteur__rempli" style={{ width: `${progres * 100}%` }} />
          {!direct && <span className="lecteur__pouce" style={{ left: `${progres * 100}%` }} />}
          {chapitres.filter((c) => c > 0).map((c) => (
            <span key={c} className="lecteur__chapitre" style={{ left: `${(c / duree) * 100}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
