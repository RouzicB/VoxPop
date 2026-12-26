// A list to choose from in the colours of the site: the browser draws its own <select> list, which cannot be styled.
// Same keys as a native one: arrows, Home, End, first letter, Enter, Escape.
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Portrait } from './ui';
import { Icon, type IconName } from './icons/Icon';
import { cx } from '../lib/utils';

export interface GroupeListe {
  titre?: string;
  icone?: IconName;
  options: { valeur: number; label: string; photo?: string }[];
}

const simple = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function ListeDeroulante({ label, valeur, groupes, onChange, className }: {
  label: string; valeur: number; groupes: GroupeListe[]; onChange: (valeur: number) => void; className?: string;
}) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const options = groupes.flatMap((g) => g.options);
  const choisie = options.findIndex((o) => o.valeur === valeur);
  const [actif, setActif] = useState<number | null>(null); // option the arrows are on, null when the list is closed
  const ouvert = actif !== null;
  const fermer = () => setActif(null);
  const choisir = (n: number) => { fermer(); if (n !== choisie) onChange(options[n].valeur); };

  // Opens on the current choice
  useLayoutEffect(() => {
    const panneau = ref.current?.querySelector<HTMLElement>('.liste__panneau');
    const option = panneau?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (ouvert && panneau && option) panneau.scrollTop = option.offsetTop - (panneau.clientHeight - option.offsetHeight) / 2;
  }, [ouvert]);

  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setActif(null); };
    document.addEventListener('pointerdown', dehors);
    return () => document.removeEventListener('pointerdown', dehors);
  }, [ouvert]);

  const auClavier = (e: KeyboardEvent) => {
    const valide = e.key === 'Enter' || e.key === ' ';
    if (actif === null) {
      if (!valide && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      return setActif(Math.max(choisie, 0));
    }
    if (e.key === 'Tab') return fermer();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Escape closes the list, not the window it is in
    e.stopPropagation();
    e.preventDefault();
    if (e.key === 'Escape') return fermer();
    if (valide) return choisir(actif);
    let n = actif;
    if (e.key === 'ArrowDown') n = Math.min(actif + 1, options.length - 1);
    else if (e.key === 'ArrowUp') n = Math.max(actif - 1, 0);
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = options.length - 1;
    else if (e.key.length === 1) {
      const suite = options.map((_, k) => (actif + 1 + k) % options.length);
      n = suite.find((k) => simple(options[k].label).startsWith(simple(e.key))) ?? actif;
    }
    setActif(n);
    document.getElementById(`${id}-${n}`)?.scrollIntoView({ block: 'nearest' });
  };

  let rang = 0;
  return (
    <div ref={ref} className={cx('liste', className)} onKeyDown={auClavier} onKeyUp={(e) => e.key === ' ' && e.preventDefault()}>
      <button
        type="button"
        role="combobox"
        className="liste__bouton"
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        aria-controls={ouvert ? `${id}-liste` : undefined}
        aria-activedescendant={ouvert ? `${id}-${actif}` : undefined}
        aria-labelledby={`${id}-nom ${id}-choix`}
        onClick={() => (ouvert ? fermer() : setActif(Math.max(choisie, 0)))}
      >
        <span id={`${id}-nom`} className="sr-only">{label}</span>
        <span id={`${id}-choix`} className="liste__choix">{options[choisie]?.label}</span>
        <Icon name="chevron-down" size={18} />
      </button>
      {ouvert && (
        <>
          {/* A press next to the list only closes it */}
          <div className="liste__voile" onClick={fermer} />
          <div id={`${id}-liste`} className="liste__panneau" role="listbox" aria-label={label} tabIndex={-1}>
            {groupes.map((g, k) => (
              <div key={g.titre ?? k} role={g.titre ? 'group' : 'presentation'} aria-labelledby={g.titre ? `${id}-g${k}` : undefined}>
                {g.titre && <p id={`${id}-g${k}`} className="liste__titre">{g.icone && <Icon name={g.icone} size={18} />}{g.titre}</p>}
                {g.options.map((o) => {
                  const n = rang++;
                  return (
                    <div
                      key={o.valeur}
                      id={`${id}-${n}`}
                      role="option"
                      aria-selected={n === choisie}
                      className={cx('liste__option', n === actif && 'liste__option--actif')}
                      onMouseDown={(e) => e.preventDefault()} // the button keeps the focus
                      onPointerMove={(e) => (e.movementX || e.movementY) && n !== actif && setActif(n)}
                      onClick={() => choisir(n)}
                    >
                      {o.photo && <Portrait src={o.photo} taille={28} />}
                      <span>{o.label}</span>
                      {n === choisie && <Icon name="check" size={18} />}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
