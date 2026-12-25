import { useMemo, useSyncExternalStore } from 'react';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/** Fisher–Yates shuffle (returns a new array). */
export function melanger<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const sansAbonnement = () => () => {};

/**
 * False in the pre-rendered HTML and while React takes it over, then true. Anything that depends on
 * the visit (random order, today's date) waits for it, otherwise the build-time value would be shown.
 */
export function useHydrate(): boolean {
  return useSyncExternalStore(sansAbonnement, () => true, () => false);
}

/**
 * Random order drawn once per visit of the page ("ordre tiré au sort à chaque visite").
 * `attente` hides the list until the draw: the pre-rendered order is the same for everyone and must not be seen.
 * Also use it as the list's `key`: a scroll-snap rail follows its first card when the order changes, so without
 * a fresh list the same candidate would always be in front on mobile.
 */
export function useTirage<T>(items: readonly T[], cle: unknown = items): { ordre: T[]; attente: string | false } {
  const hydrate = useHydrate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ordre = useMemo(() => (hydrate ? melanger(items) : [...items]), [cle, hydrate]);
  return { ordre, attente: !hydrate && 'attente-visite' };
}

/** Current "#anchor" of the URL, without the "#". */
export function useAncre(): string {
  return useSyncExternalStore(
    (abonner) => {
      window.addEventListener('hashchange', abonner);
      return () => window.removeEventListener('hashchange', abonner);
    },
    () => window.location.hash.slice(1),
    () => '',
  );
}

export async function partager(titre: string, url = window.location.href): Promise<'partage' | 'copie' | 'echec'> {
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ title: titre, url });
      return 'partage';
    }
    await navigator.clipboard.writeText(url);
    return 'copie';
  } catch {
    return 'echec';
  }
}

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[\u00a0\u202f]/g, ' ');

export const nombre = (n: number) => n.toLocaleString('fr-FR').replace(/ /g, ' ');

/** "2:40" style clock for a number of seconds (h:mm:ss above one hour). */
export function horloge(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return `${h ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

export function telecharger(nom: string, contenu: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const LARGE = '(min-width: 960px)';

/** True on the desktop layout (same 960px breakpoint as the CSS), kept in sync on resize. */
export function useEcranLarge(): boolean {
  return useSyncExternalStore(
    (abonner) => {
      const m = matchMedia(LARGE);
      m.addEventListener('change', abonner);
      return () => m.removeEventListener('change', abonner);
    },
    () => matchMedia(LARGE).matches,
    () => true,
  );
}
