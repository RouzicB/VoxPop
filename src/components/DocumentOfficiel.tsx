// The official text behind a proposal, as a picture: the page of the PDF or the passage of the candidate's site.
// Same frame for every candidate. A picture is only downloaded when it is opened (eco-design).
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Bouton, BoutonIcone, Feuille, Portrait } from './ui';
import { Icon } from './icons/Icon';
import { cx } from '../lib/utils';
import type { PageOfficielle } from '../data/documents';
import { CANDIDATS_PAR_ID, nomComplet } from '../data/candidats';
import { THEMES } from '../data/themes';

const SUJETS = new Map(THEMES.flatMap((t) => t.sujets.map((s) => [s.id, { t, s }] as const)));

export function BoutonTexteOfficiel({ pages, depart = 0, label = 'Voir le texte officiel', variante = 'contour', className }: {
  pages: PageOfficielle[]; depart?: number; label?: string; variante?: 'contour' | 'tonal'; className?: string;
}) {
  const [ouvert, setOuvert] = useState(false);
  if (!pages.length) return null;
  return (
    <>
      <Bouton variante={variante} taille="sm" icone="file-text" className={className} aria-haspopup="dialog" onClick={() => setOuvert(true)}>{label}</Bouton>
      {ouvert && <TexteOfficiel pages={pages} depart={depart} onClose={() => setOuvert(false)} />}
    </>
  );
}

export function TexteOfficiel({ pages, depart = 0, onClose }: { pages: PageOfficielle[]; depart?: number; onClose: () => void }) {
  const [i, setI] = useState(depart);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const p = pages[i];
  const c = CANDIDATS_PAR_ID[p.candidat];
  const { t: theme, s: sujet } = SUJETS.get(p.sujet)!;
  const resume = sujet.propositions[p.candidat]!;
  const plusieursCandidats = pages.some((x) => x.candidat !== p.candidat);
  const plusieursSujets = pages.some((x) => x.sujet !== p.sujet);

  // Zooming brings the point that was pressed to the middle. With the button: from the top left corner.
  useLayoutEffect(() => {
    const el = cadre.current;
    if (!el || !zoom) return;
    el.scrollLeft = zoom.x * el.scrollWidth - el.clientWidth / 2;
    el.scrollTop = zoom.y * el.scrollHeight - el.clientHeight / 2;
  }, [zoom]);

  const aller = (n: number) => { setI((n + pages.length) % pages.length); setZoom(null); };
  const basculer = (e?: MouseEvent<HTMLElement>) => {
    if (zoom) return setZoom(null);
    const r = cadre.current?.querySelector('img')?.getBoundingClientRect();
    setZoom(e && r ? { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } : { x: 0, y: 0 });
  };
  // Once zoomed in, the arrows move the picture
  const fleches = useEffectEvent((e: KeyboardEvent) => {
    if (zoom || pages.length < 2 || (e.target as HTMLElement).tagName === 'SELECT') return;
    if (e.key === 'ArrowRight') aller(i + 1);
    if (e.key === 'ArrowLeft') aller(i - 1);
  });
  useEffect(() => {
    const auClavier = (e: KeyboardEvent) => fleches(e);
    document.addEventListener('keydown', auClavier);
    return () => document.removeEventListener('keydown', auClavier);
  }, []);

  return (
    <Feuille
      ouvert
      onClose={onClose}
      titre={
        <span className="officiel__qui">
          <Portrait src={c.photo} taille={40} />
          <span>{nomComplet(c)}<span>Texte officiel, {theme.titre.toLowerCase()}{'\u00a0'}: {sujet.titre.toLowerCase()}</span></span>
        </span>
      }
      className="officiel"
      labelFermer="Fermer le texte officiel"
      pied={
        <div className="officiel__source">
          <p><strong>{p.titre}</strong><span>{p.date[0].toUpperCase() + p.date.slice(1)}{p.page ? `, page ${p.page} du PDF` : ''}</span></p>
          <Bouton variante="contour" taille="sm" href={p.url} iconeFin="external-link">Ouvrir l’original</Bouton>
        </div>
      }
    >
      <div className="officiel__contenu">
        {/* A candidate with many pages: straight to a subject */}
        {pages.length > 1 && (
          <div className="officiel__nav">
            <BoutonIcone icone="chevron-left" label="Texte précédent" onClick={() => aller(i - 1)} />
            <label className="officiel__choix">
              <span className="sr-only">Choisir un texte</span>
              <select value={i} onChange={(e) => aller(Number(e.target.value))}>
                {plusieursCandidats || !plusieursSujets
                  ? pages.map((x, n) => <option key={x.candidat + x.image} value={n}>{plusieursCandidats ? nomComplet(CANDIDATS_PAR_ID[x.candidat]) : `Document ${n + 1}`}{memeSuite(pages, n)}</option>)
                  : THEMES.filter((t) => pages.some((x) => SUJETS.get(x.sujet)!.t === t)).map((t) => (
                      <optgroup key={t.id} label={t.titre}>
                        {pages.map((x, n) => SUJETS.get(x.sujet)!.t === t && <option key={x.sujet + x.image} value={n}>{SUJETS.get(x.sujet)!.s.titre}{memeSuite(pages, n)}</option>)}
                      </optgroup>
                    ))}
              </select>
              <Icon name="chevron-down" size={18} />
            </label>
            <p className="officiel__rang" aria-live="polite">{i + 1} sur {pages.length}</p>
            <BoutonIcone icone="chevron-right" label="Texte suivant" onClick={() => aller(i + 1)} />
          </div>
        )}
        <p className="officiel__resume"><strong>Notre résumé{'\u00a0'}:</strong> {resume}</p>
        <div className="officiel__vue">
          <div key={p.image + p.sujet} ref={cadre} className="officiel__cadre" tabIndex={0} role="region" aria-label="Image du texte officiel, à faire défiler">
            <img
              src={p.image}
              width={p.largeur}
              height={p.hauteur}
              // Wide pages are set in small type
              style={{ '--zoom': p.largeur > p.hauteur ? '1000px' : '660px' } as CSSProperties}
              className={cx(p.page ? 'officiel__page' : 'officiel__passage', zoom && 'officiel__image--zoom')}
              alt={`${p.titre}${p.page ? `, page ${p.page}` : ''}. Le texte se lit aussi dans le document d’origine.`}
              onClick={basculer}
            />
          </div>
          <BoutonIcone icone={zoom ? 'minimize' : 'maximize'} label={zoom ? 'Revoir en entier' : 'Agrandir'} onClick={() => basculer()} className="officiel__zoom" iconeTaille={19} />
        </div>
      </div>
    </Feuille>
  );
}

/** Two documents for one proposal: the second one says so. */
const memeSuite = (pages: PageOfficielle[], n: number) => {
  const avant = pages.slice(0, n).filter((x) => x.candidat === pages[n].candidat && x.sujet === pages[n].sujet).length;
  return avant && pages.some((x) => x.candidat !== pages[n].candidat || x.sujet !== pages[n].sujet) ? ` (${avant + 1})` : '';
};
