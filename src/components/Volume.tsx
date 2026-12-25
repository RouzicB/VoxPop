// UI/Volume: sound button and volume bar, shared by the player and the shorts.
// The level is a reading preference: it is kept from one video to the next.
import { useEffect, useState, type CSSProperties, type RefObject } from 'react';
import { Icon } from './icons/Icon';
import { useStore } from '../state/store';
import { cx } from '../lib/utils';

/** Applies the saved volume to a video. `cle` changes when another <video> element takes its place. */
export function useVolume(media: RefObject<HTMLVideoElement | null>, cle?: string) {
  const { volume, muet } = useStore().prefs;
  useEffect(() => {
    const m = media.current;
    if (!m) return;
    m.volume = volume;
    m.muted = muet;
  }, [media, volume, muet, cle]);
}

/** iPhone and iPad leave the volume to the side buttons: a page can only mute there. */
function useVolumeReglable() {
  const [reglable, setReglable] = useState(true);
  useEffect(() => {
    const essai = document.createElement('video');
    essai.volume = 0.5;
    // iOS first accepts the value, then puts it back to 1
    const i = window.setTimeout(() => setReglable(essai.volume === 0.5), 0);
    return () => window.clearTimeout(i);
  }, []);
  return reglable;
}

export function Volume({ className }: { className?: string }) {
  const { prefs, setPref } = useStore();
  const reglable = useVolumeReglable();
  const niveau = prefs.muet ? 0 : prefs.volume;
  const pourcent = Math.round(niveau * 100);

  const regler = (v: number) => {
    // At zero the sound is off, and the last level stays in memory for the button
    setPref('muet', v === 0);
    if (v > 0) setPref('volume', v);
  };
  const basculer = () => {
    // After a slide down to zero, the level in memory can be too low to be heard
    if (prefs.muet && prefs.volume < 0.2) setPref('volume', 0.5);
    setPref('muet', !prefs.muet);
  };

  return (
    // A finger on the bar must not count as a swipe to another short
    <span className={cx('volume', className)} onTouchStart={(e) => e.stopPropagation()}>
      <button type="button" onClick={basculer} aria-label={prefs.muet ? 'Remettre le son' : 'Couper le son'}>
        <Icon name={prefs.muet ? 'volume-x' : niveau < 0.5 ? 'volume-1' : 'volume-2'} size={20} color="#fffbf5" fill="none" />
      </button>
      {reglable && (
        <input
          type="range"
          className="volume__barre"
          min={0}
          max={100}
          step={5}
          value={pourcent}
          onChange={(e) => regler(Number(e.target.value) / 100)}
          aria-label="Volume"
          aria-valuetext={`${pourcent} %`}
          style={{ '--niveau': `${pourcent}%` } as CSSProperties}
        />
      )}
    </span>
  );
}
