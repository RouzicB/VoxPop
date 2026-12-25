// Files made by scripts/videos: <base>.mp4 (720p), <base>-480.mp4 (data saving) and <base>.m4a (sound only).
import { useEffect, useState } from 'react';
import type { Qualite } from '../state/store';

type Connexion = { saveData?: boolean; effectiveType?: string };
type Reglages = { audioSeul: boolean; qualite: Qualite };

/** End of the file name for these reading settings. "auto" follows the connection when the browser describes it. */
export function useVersionVideo({ audioSeul, qualite }: Reglages) {
  const [lente, setLente] = useState(false);
  useEffect(() => {
    const c = (navigator as { connection?: Connexion }).connection;
    setLente(Boolean(c && (c.saveData || (c.effectiveType && c.effectiveType !== '4g'))));
  }, []);
  if (audioSeul) return '.m4a';
  return qualite === 'economie' || (qualite === 'auto' && lente) ? '-480.mp4' : '.mp4';
}

/** File to play for these reading settings. */
export function useFichierVideo(base: string | undefined, prefs: Reglages) {
  const version = useVersionVideo(prefs);
  return base && base + version;
}
