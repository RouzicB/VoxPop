// Motion helpers. The animations themselves are in src/styles/animations.css.
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

type Routeur = { back: () => void; push: (to: string) => void; replace: (to: string) => void };
type Historique = { entries: () => { url: string | null; index: number }[]; currentEntry: { index: number } | null };

let retourDepuis = -Infinity;

/**
 * "Retour" buttons of the site: the page before, or the page given by `vers` (routes.ts) whatever was opened in between.
 * When that page is in the history we go back to it, so the reader finds it at the same place.
 */
export function revenir(router: Routeur, vers?: string) {
  if (vers) {
    const { navigation } = window as unknown as { navigation?: Historique };
    const ici = navigation?.currentEntry?.index ?? 0;
    const cible = navigation?.entries().findLast((e) => e.index < ici && e.url && new URL(e.url).pathname === vers);
    if (!cible) return router.replace(vers);
    retourDepuis = performance.now();
    return window.history.go(cible.index - ici);
  }
  if (window.history.length <= 1) return router.push('/');
  retourDepuis = performance.now();
  router.back();
}

/**
 * A new page always starts at the top. Next.js scrolls once; on a phone the page may still be gliding from the last
 * swipe and carry on in the new one, so the position is held for a moment, until the finger comes back.
 * Going back keeps the place where the reader was, and links to a word or a section keep their target.
 *
 * It also lets the new page fade in (animations.css). Nothing else on the screen moves or is drawn again: the browser's
 * own page transitions photograph the bars, and Safari shows a hole in their place for an instant.
 */
export function usePageSuivante(chemin: string) {
  const retourVers = useRef<string | null>(null);
  const precedent = useRef(chemin);
  useLayoutEffect(() => {
    const onPop = () => { retourVers.current = window.location.pathname; };
    window.addEventListener('popstate', onPop, true);
    return () => window.removeEventListener('popstate', onPop, true);
  }, []);
  useLayoutEffect(() => {
    if (precedent.current === chemin) return;
    precedent.current = chemin;
    const retour = retourVers.current === chemin;
    retourVers.current = null;
    const html = document.documentElement;
    // Going back with a swipe already moves the whole screen: only our own buttons get the fade
    html.toggleAttribute('data-arrivee', !retour || performance.now() - retourDepuis < 2000);
    retourDepuis = -Infinity;
    if (retour || window.location.hash) return;
    // Phones flash their scrollbar in the corner when the page goes back to the top
    html.setAttribute('data-change', '');
    const visible = window.setTimeout(() => html.removeAttribute('data-change'), 900);
    const fin = performance.now() + 400;
    let image = 0;
    const tenir = () => {
      if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' });
      if (performance.now() < fin) image = requestAnimationFrame(tenir);
    };
    const lacher = () => cancelAnimationFrame(image);
    tenir();
    const gestes = ['touchstart', 'wheel', 'keydown', 'pointerdown'];
    gestes.forEach((g) => window.addEventListener(g, lacher, { passive: true }));
    return () => { lacher(); window.clearTimeout(visible); html.removeAttribute('data-change'); gestes.forEach((g) => window.removeEventListener(g, lacher)); };
  }, [chemin]);
}

let depart: { cadre: DOMRect; t: number } | null = null;

/** The portrait of a candidate moves from the card that was tapped to the top of the sheet. */
export const partirDuPortrait = (carte: Element) => {
  const cadre = carte.querySelector('.portrait')?.getBoundingClientRect();
  depart = cadre ? { cadre, t: performance.now() } : null;
};

export function useArriveePortrait(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const d = depart;
    depart = null;
    const el = ref.current?.querySelector('.portrait');
    if (!d || !el || performance.now() - d.t > 3000 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    // The page is about to go back to the top
    const x = d.cadre.x - r.x, y = d.cadre.y - (r.y + window.scrollY);
    el.animate(
      [{ transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${d.cadre.width / r.width}, ${d.cadre.height / r.height})` }, { transformOrigin: '0 0', transform: 'none' }],
      { duration: 380, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' },
    );
  }, [ref]);
}

/** Class of what a tab or a filter replaces in place: it fades in, except when the page opens. */
export function useBascule(cle: unknown): 'bascule' | undefined {
  const [initiale] = useState(cle);
  const [change, setChange] = useState(false);
  if (!change && cle !== initiale) setChange(true);
  return change ? 'bascule' : undefined;
}

/** Closing animation of an overlay. React removes it at once: a still copy stays on screen while it fades. */
export function useSortie(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const copie = el.cloneNode(true) as HTMLElement;
      const defile = [...el.querySelectorAll('*')].map((x) => [x.scrollLeft, x.scrollTop]);
      copie.classList.add('sortie');
      copie.inert = true;
      copie.querySelectorAll('[id], [role]').forEach((x) => { x.removeAttribute('id'); x.removeAttribute('role'); });
      queueMicrotask(() => {
        if (el.isConnected) return; // still there: React only replayed the effect
        document.body.append(copie);
        copie.querySelectorAll('*').forEach((x, i) => { if (defile[i]?.some(Boolean)) [x.scrollLeft, x.scrollTop] = defile[i]; });
        window.setTimeout(() => copie.remove(), 220);
      });
    };
  }, [ref]);
}

let verrous = 0;

/** What the browser counts as 100vw. Some leave the scrollbar out of it as long as it is always there (base.css). */
function largeurVue() {
  const sonde = document.createElement('i');
  sonde.style.cssText = 'position:fixed;width:100vw;visibility:hidden';
  document.body.append(sonde);
  const l = sonde.getBoundingClientRect().width;
  sonde.remove();
  return l;
}

/**
 * Nothing scrolls behind an overlay. The scrollbar goes away: its width (--barre) is given back as padding to the page
 * and to the overlay, and 100vw (--vue, tokens.css) stays what it was, so nothing moves sideways. Call it before the
 * browser paints (useLayoutEffect).
 */
export function bloquerDefilement() {
  const { body, documentElement: html } = document;
  if (++verrous === 1) {
    const avant = html.getBoundingClientRect().width, vue = largeurVue();
    body.classList.add('sans-defilement');
    html.style.setProperty('--barre', `${html.getBoundingClientRect().width - avant}px`);
    html.style.setProperty('--vue-en-trop', `${largeurVue() - vue}px`);
  }
  return () => {
    if (--verrous > 0) return;
    body.classList.remove('sans-defilement');
    html.style.removeProperty('--vue-en-trop');
  };
}

/** Keeps the pressed button in view while the panels around it fold. */
export function garderVisible(el: Element) {
  const fin = performance.now() + 340;
  const pas = () => {
    el.scrollIntoView({ block: 'nearest' });
    if (performance.now() < fin) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}
