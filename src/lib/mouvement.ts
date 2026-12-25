// Motion helpers. The animations themselves are in src/styles/animations.css.
import { useLayoutEffect, useState, type RefObject } from 'react';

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

/** Nothing scrolls behind an overlay. The page keeps the width of the scrollbar, so nothing moves sideways. */
export function bloquerDefilement() {
  const { body, documentElement: html } = document;
  if (!body.classList.contains('sans-defilement')) html.style.setProperty('--barre', `${window.innerWidth - html.clientWidth}px`);
  body.classList.add('sans-defilement');
  return () => body.classList.remove('sans-defilement');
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
