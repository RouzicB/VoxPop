// Files made by scripts/videos: <base>.mp4 (720p), <base>-480.mp4 (data saving) and <base>.m4a (sound only).
import { useEffect, useState } from 'react';
import type { Qualite } from '../state/store';

type Connexion = { saveData?: boolean; effectiveType?: string };

/** File to play for these reading settings. "auto" follows the connection when the browser describes it. */
export function useFichierVideo(base: string | undefined, prefs: { audioSeul: boolean; qualite: Qualite }) {
  const [lente, setLente] = useState(false);
  useEffect(() => {
    const c = (navigator as { connection?: Connexion }).connection;
    setLente(Boolean(c && (c.saveData || (c.effectiveType && c.effectiveType !== '4g'))));
  }, []);
  if (!base) return undefined;
  if (prefs.audioSeul) return `${base}.m4a`;
  return prefs.qualite === 'economie' || (prefs.qualite === 'auto' && lente) ? `${base}-480.mp4` : `${base}.mp4`;
}
