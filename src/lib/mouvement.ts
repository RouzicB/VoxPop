// Motion helpers. The animations themselves are in src/styles/animations.css.
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

type Routeur = { back: () => void; push: (to: string) => void };

let retourDepuis = -Infinity;

/** "Retour" buttons of the site. */
export function revenir(router: Routeur, sinon = '/') {
  if (window.history.length <= 1) return router.push(sinon);
  retourDepuis = performance.now();
  router.back();
}

/** React plays no page transition when going back: a page reached with one of our buttons fades in by itself. */
export function useRetour(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (ref.current && performance.now() - retourDepuis < 2000) ref.current.dataset.retour = '';
    retourDepuis = -Infinity;
  }, [ref]);
}

/**
 * A new page always starts at the top. Next.js scrolls once; on a phone the page may still be gliding from the last
 * swipe and carry on in the new one, so the position is held for a moment, until the finger comes back.
 * Going back keeps the place where the reader was, and links to a word or a section keep their target.
 */
export function useHautDePage(chemin: string) {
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
    if (retour || window.location.hash) return;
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
    return () => { lacher(); gestes.forEach((g) => window.removeEventListener(g, lacher)); };
  }, [chemin]);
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
      const defile = [...el.querySelectorAll('*')].map((x) => x.scrollTop);
      copie.classList.add('sortie');
      copie.inert = true;
      copie.querySelectorAll('[id], [role]').forEach((x) => { x.removeAttribute('id'); x.removeAttribute('role'); });
      queueMicrotask(() => {
        if (el.isConnected) return; // still there: React only replayed the effect
        document.body.append(copie);
        copie.querySelectorAll('*').forEach((x, i) => { if (defile[i]) x.scrollTop = defile[i]; });
        window.setTimeout(() => copie.remove(), 220);
      });
    };
  }, [ref]);
}

let verrous = 0;

/**
 * Nothing scrolls behind an overlay. The scrollbar goes away: its width (--barre) is given back as padding to the page
 * and to the overlay, so neither moves sideways. Call it before the browser paints (useLayoutEffect).
 */
export function bloquerDefilement() {
  const { body, documentElement: html } = document;
  if (++verrous === 1) {
    const avant = html.getBoundingClientRect().width;
    body.classList.add('sans-defilement');
    html.style.setProperty('--barre', `${html.getBoundingClientRect().width - avant}px`);
  }
  return () => {
    if (--verrous === 0) body.classList.remove('sans-defilement');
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
