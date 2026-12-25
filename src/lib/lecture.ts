// Gestures shared by the player and the shorts: double tap or arrow keys to move by 5 seconds, full screen.
import { useCallback, useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react';

const PAS = 5;
/** Time left for a second tap, in ms. */
const DELAI = 280;

export type Saut = { sens: 1 | -1; total: number; n: number };

/** Moves by 5 seconds. Quick moves in the same direction add up in the message shown on the video. */
export function useSauts(avancer: (secondes: number) => void) {
  const [saut, setSaut] = useState<Saut | null>(null);
  const sauter = useCallback((sens: 1 | -1) => {
    avancer(sens * PAS);
    setSaut((s) => (s?.sens === sens ? { sens, total: s.total + PAS, n: s.n + 1 } : { sens, total: PAS, n: 1 }));
  }, [avancer]);
  useEffect(() => {
    if (!saut) return;
    const i = window.setTimeout(() => setSaut(null), 700);
    return () => window.clearTimeout(i);
  }, [saut]);
  return { saut, sauter };
}

/**
 * Click handler of the picture. With a mouse: play or pause at once. With a finger: a second tap on the same half
 * moves by 5 seconds instead (right: forward, left: back), and so does every quick tap that follows.
 */
export function useTape({ enLecture, simple, double }: { enLecture: boolean; simple: () => void; double?: (sens: 1 | -1) => void }) {
  const r = useRef({ t: 0, sens: 0, serie: false, attente: 0 });
  useEffect(() => () => window.clearTimeout(r.current.attente), []);
  return (e: MouseEvent<HTMLElement>) => {
    if (!double || (e.nativeEvent as PointerEvent).pointerType === 'mouse') return simple();
    const b = e.currentTarget.getBoundingClientRect();
    const sens = e.clientX > b.left + b.width / 2 ? 1 : -1;
    const v = r.current;
    const suite = Date.now() - v.t < (v.serie ? 600 : DELAI) && v.sens === sens;
    window.clearTimeout(v.attente);
    Object.assign(v, { t: Date.now(), sens, serie: suite });
    if (suite) return double(sens);
    // Starting needs no wait: a second tap would only go further in the video
    if (enLecture) v.attente = window.setTimeout(simple, DELAI);
    else simple();
  };
}

/** Keys that belong to the focused control: a field, the volume bar, a list of tabs. */
export const toucheReservee = (e: KeyboardEvent) =>
  e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey ||
  Boolean((e.target as Element).closest?.('input, textarea, select, [role="tab"], [role="radio"]')) ||
  Boolean(document.querySelector('[role="dialog"]'));

type VideoIOS = HTMLVideoElement & { webkitEnterFullscreen?: () => void };
type BoiteWebkit = HTMLElement & { webkitRequestFullscreen?: () => void };
type DocumentWebkit = Document & { webkitFullscreenElement?: Element; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => void };

/**
 * Full screen of the whole player, with its buttons and subtitles. An iPhone only allows it for the video itself:
 * its own player opens, and shows the subtitles given in `sousTitres`.
 */
export function usePleinEcran(boite: RefObject<HTMLElement | null>, media: RefObject<HTMLVideoElement | null>, sousTitres?: { t: number; texte: string }[], fin = 0) {
  const [plein, setPlein] = useState(false);
  const [possible, setPossible] = useState(true);
  const piste = useRef<TextTrack | null>(null);

  useEffect(() => {
    const d = document as DocumentWebkit;
    setPossible(Boolean(d.fullscreenEnabled || d.webkitFullscreenEnabled || (media.current as VideoIOS | null)?.webkitEnterFullscreen));
    const suivre = () => setPlein(Boolean(boite.current) && (d.fullscreenElement ?? d.webkitFullscreenElement) === boite.current);
    const evenements = ['fullscreenchange', 'webkitfullscreenchange'];
    evenements.forEach((x) => d.addEventListener(x, suivre));
    return () => evenements.forEach((x) => d.removeEventListener(x, suivre));
  }, [boite, media]);

  useEffect(() => {
    const m = media.current;
    if (!m) return;
    const sortir = () => { if (piste.current) piste.current.mode = 'disabled'; };
    m.addEventListener('webkitendfullscreen', sortir);
    return () => m.removeEventListener('webkitendfullscreen', sortir);
  }, [media]);

  const basculer = (avecSousTitres: boolean) => {
    const d = document as DocumentWebkit;
    if (d.fullscreenElement) return void d.exitFullscreen();
    if (d.webkitFullscreenElement) return d.webkitExitFullscreen?.();
    const b = boite.current as BoiteWebkit | null;
    if (d.fullscreenEnabled && b?.requestFullscreen) {
      b.requestFullscreen()
        // A phone held upright turns the picture; computers refuse, and stay as they are
        .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.('landscape'))
        .catch(() => {});
      return;
    }
    if (d.webkitFullscreenEnabled && b?.webkitRequestFullscreen) return b.webkitRequestFullscreen();
    const m = media.current as VideoIOS | null;
    if (!m?.webkitEnterFullscreen) return;
    if (!piste.current && sousTitres?.length) {
      piste.current = m.addTextTrack('subtitles', 'Français', 'fr');
      sousTitres.forEach((s, i) => piste.current!.addCue(new VTTCue(s.t, sousTitres[i + 1]?.t ?? Math.max(fin, s.t + 1), s.texte)));
    }
    if (piste.current) piste.current.mode = avecSousTitres ? 'showing' : 'disabled';
    const ouvrir = () => { try { m.webkitEnterFullscreen!(); } catch { /* sound only: nothing to show */ } };
    if (m.readyState) ouvrir();
    else m.addEventListener('loadedmetadata', ouvrir, { once: true });
  };

  return { plein, possible, basculer };
}
