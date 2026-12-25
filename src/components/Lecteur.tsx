// UI/Lecteur vidéo. Nothing starts on its own (eco-design): playback begins on a tap.
// Audio only, subtitles and quality follow the reading settings.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons/Icon';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { cx, horloge, nombre } from '../lib/utils';
import fondAudio from '../assets/motifs/lecteur-audio.svg';

type Props = {
  titre: string;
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

export function Lecteur({ titre, image, duree, sousTitres, chapitres = [], debut = 0, direct, parle, onTemps, onLecture, temps, className, enTete, vertical }: Props) {
  const { prefs, setPref } = useStore();
  const { ouvrir } = useUI();
  const [t, setT] = useState(direct ? direct.horloge : debut);
  const [lecture, setLecture] = useState(false);
  const boite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (temps !== undefined) setT(temps);
  }, [temps]);

  useEffect(() => {
    if (!lecture) return;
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
  }, [lecture, duree, direct]);

  useEffect(() => { onTemps?.(t); }, [t, onTemps]);
  useEffect(() => { onLecture?.(lecture); }, [lecture, onLecture]);

  const st = typeof sousTitres === 'string' ? sousTitres : [...sousTitres].reverse().find((s) => s.t <= t)?.texte ?? sousTitres[0]?.texte;
  const progres = direct ? 1 : t / duree;

  const basculer = () => setLecture((l) => !l);

  return (
    <div
      ref={boite}
      className={cx('lecteur', vertical && 'lecteur--vertical', prefs.audioSeul && 'lecteur--audio', className)}
      onKeyDown={(e) => {
        if (e.key === ' ' && e.target === e.currentTarget) { e.preventDefault(); basculer(); }
      }}
      tabIndex={0}
      aria-label={`Lecteur : ${titre}`}
    >
      {prefs.audioSeul ? (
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
      <div className="lecteur__voile" aria-hidden />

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

      {prefs.sousTitres && st && (
        <p className="lecteur__st" aria-live="off">{st}</p>
      )}

      <div className="lecteur__bas">
        <div className="lecteur__ligne">
          <span className="lecteur__temps">
            {direct ? `En direct · ${horloge(t)}` : `${horloge(t)} / ${horloge(duree)}`}
          </span>
          {prefs.qualite === 'economie' && !prefs.audioSeul && <span className="lecteur__qualite">480p · économie de données</span>}
          <span className="lecteur__ctrl">
            <button type="button" onClick={() => setPref('sousTitres', !prefs.sousTitres)} aria-pressed={prefs.sousTitres} aria-label="Sous-titres">
              <Icon name="captions" size={20} color="#fffbf5" fill={prefs.sousTitres ? 'var(--palette-moutarde)' : 'none'} />
            </button>
            <button type="button" onClick={() => setPref('audioSeul', !prefs.audioSeul)} aria-pressed={prefs.audioSeul} aria-label="Audio seul">
              <Icon name="headphones" size={20} color="#fffbf5" fill={prefs.audioSeul ? 'var(--palette-moutarde)' : 'none'} />
            </button>
            <button type="button" onClick={() => ouvrir({ type: 'reglages-lecture' })} aria-label="Réglages de lecture">
              <Icon name="sliders-horizontal" size={20} color="#fffbf5" fill="none" />
            </button>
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
            setT(Math.round(((e.clientX - r.left) / r.width) * duree));
          }}
          onKeyDown={(e) => {
            if (direct) return;
            if (e.key === 'ArrowRight') setT((x) => Math.min(duree, x + 5));
            if (e.key === 'ArrowLeft') setT((x) => Math.max(0, x - 5));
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
