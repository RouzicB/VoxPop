// Shared building blocks of the VoxPop design system (UI/Bouton, UI/Puce, UI/Segment, UI/Champ,
// UI/Interrupteur, UI/Verdict, cards, section heads, sources…).
import { Fragment, useEffectEvent, useId, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Link } from './Lien';
import { Icon } from './icons/Icon';
import type { IconName } from './icons/iconData';
import { bloquerDefilement, revenir, useSortie } from '../lib/mouvement';
import { cx, partager } from '../lib/utils';
import { useStore } from '../state/store';
import { VERDICTS, type Verdict } from '../data/verifications';
import { TERMES } from '../data/glossaire';
import { useUI } from '../state/ui';
import { nbSujets, type Theme } from '../data/themes';
import coin56 from '../assets/motifs/debats-coin-56.svg';
import bandeauClimat from '../assets/motifs/bandeau-climat.svg';
import bandeauDeuxSoleils from '../assets/motifs/bandeau-deux-soleils.svg';
import bandeauLune from '../assets/motifs/bandeau-lune.svg';
import bandeauNuit from '../assets/motifs/bandeau-nuit.svg';
import bandeauSoleilLevant from '../assets/motifs/bandeau-soleil-levant.svg';
import bandeauClimatSombre from '../assets/motifs/bandeau-climat-sombre.svg';
import bandeauDeuxSoleilsSombre from '../assets/motifs/bandeau-deux-soleils-sombre.svg';
import bandeauLuneSombre from '../assets/motifs/bandeau-lune-sombre.svg';
import bandeauNuitSombre from '../assets/motifs/bandeau-nuit-sombre.svg';
import bandeauSoleilLevantSombre from '../assets/motifs/bandeau-soleil-levant-sombre.svg';

/* ---------- Button ---------- */

type Variante = 'primaire' | 'tonal' | 'contour' | 'clair' | 'sombre' | 'danger' | 'lien';

type BtnProps = {
  variante?: Variante;
  taille?: 'md' | 'sm';
  icone?: IconName;
  iconeFin?: IconName;
  pleine?: boolean;
  to?: string;
  href?: string;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentProps<'button'>, 'className' | 'children'>;

export function Bouton({ variante = 'primaire', taille = 'md', icone, iconeFin, pleine, to, href, className, children, ...rest }: BtnProps) {
  const cls = cx('btn', `btn--${variante}`, `btn--${taille}`, pleine && 'btn--pleine', className);
  const sz = taille === 'sm' ? 16 : 18;
  const inner = (
    <>
      {icone && <Icon name={icone} size={sz} />}
      {children && <span>{children}</span>}
      {iconeFin && <Icon name={iconeFin} size={sz} />}
    </>
  );
  if (to) return <Link href={to} className={cls}>{inner}</Link>;
  if (href)
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  return (
    <button type="button" className={cls} {...rest}>
      {inner}
    </button>
  );
}

export function BoutonIcone({ icone, label, onClick, className, taille = 44, iconeTaille = 21, to }: {
  icone: IconName; label: string; onClick?: () => void; className?: string; taille?: number; iconeTaille?: number; to?: string;
}) {
  const style = { width: taille, height: taille } as CSSProperties;
  if (to)
    return (
      <Link href={to} className={cx('btn-icone', className)} style={style} aria-label={label} title={label}>
        <Icon name={icone} size={iconeTaille} />
      </Link>
    );
  return (
    <button type="button" className={cx('btn-icone', className)} style={style} aria-label={label} title={label} onClick={onClick}>
      <Icon name={icone} size={iconeTaille} />
    </button>
  );
}

/* ---------- Chips / segmented ---------- */

export function Puce({ actif, onClick, icone, children, compte, to }: {
  actif?: boolean; onClick?: () => void; icone?: IconName; children: ReactNode; compte?: number; to?: string;
}) {
  const inner = (
    <>
      {icone && <Icon name={icone} size={16} />}
      <span>{children}</span>
      {compte !== undefined && <span className="puce__compte">{compte}</span>}
    </>
  );
  if (to)
    return (
      <Link href={to} className={cx('puce', actif && 'puce--actif')} aria-current={actif ? 'page' : undefined}>
        {inner}
      </Link>
    );
  return (
    <button type="button" className={cx('puce', actif && 'puce--actif')} aria-pressed={actif} onClick={onClick}>
      {inner}
    </button>
  );
}

export function Segment<T extends string>({ options, valeur, onChange, label, className }: {
  options: { v: T; label: string; icone?: IconName }[]; valeur: T; onChange: (v: T) => void; label: string; className?: string;
}) {
  return (
    <div className={cx('segment', className)} role="tablist" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="tab"
          aria-selected={o.v === valeur}
          className={cx('segment__item', o.v === valeur && 'segment__item--actif')}
          onClick={() => onChange(o.v)}
        >
          {o.icone && <Icon name={o.icone} size={16} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Form controls ---------- */

export function Interrupteur({ actif, onChange, label }: { actif: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      aria-label={label}
      className={cx('interrupteur', actif && 'interrupteur--actif')}
      onClick={() => onChange(!actif)}
    >
      <span className="interrupteur__bouton" />
    </button>
  );
}

export function Champ({ label, icone, aide, className, id, ...rest }: {
  label?: string; icone?: IconName; aide?: ReactNode; className?: string;
} & ComponentProps<'input'>) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className={cx('champ', className)}>
      {label && <label htmlFor={fid} className="champ__label">{label}</label>}
      <div className="champ__boite">
        {icone && <Icon name={icone} size={20} />}
        <input id={fid} {...rest} />
      </div>
      {aide && <p className="champ__aide">{aide}</p>}
    </div>
  );
}

export function ListeRadio<T extends string>({ nom, options, valeur, onChange, label }: {
  nom: string; options: { v: T; label: string }[]; valeur: T; onChange: (v: T) => void; label: string;
}) {
  return (
    <fieldset className="radios">
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <label key={o.v} className={cx('radios__item', valeur === o.v && 'radios__item--actif')}>
          <span>{o.label}</span>
          <input type="radio" name={nom} value={o.v} checked={valeur === o.v} onChange={() => onChange(o.v)} />
          <span className="radios__rond" aria-hidden />
        </label>
      ))}
    </fieldset>
  );
}

/* ---------- Badges ---------- */

export function BadgeVerdict({ verdict, taille = 'md' }: { verdict: Verdict; taille?: 'md' | 'lg' }) {
  const v = VERDICTS[verdict];
  return (
    <span className={cx('verdict', `verdict--${verdict}`, taille === 'lg' && 'verdict--lg')}>
      <Icon name={v.icone} size={taille === 'lg' ? 15 : 13} strokeWidth={2} fill="none" />
      {v.label}
    </span>
  );
}

export function BadgeDirect({ clair, children = 'En direct' }: { clair?: boolean; children?: ReactNode }) {
  return (
    <span className={cx('badge-direct', clair && 'badge-direct--clair')}>
      <span className="badge-direct__point" aria-hidden />
      {children}
    </span>
  );
}

/* ---------- Portraits ---------- */

export function Portrait({ src, alt = '', taille = 40, bord, className }: {
  src: string; alt?: string; taille?: number; bord?: boolean; className?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={taille}
      height={taille}
      loading="lazy"
      decoding="async"
      className={cx('portrait', bord && 'portrait--bord', className)}
      style={{ width: taille, height: taille }}
    />
  );
}

export function Initiale({ lettre, taille = 28 }: { lettre: string; taille?: number }) {
  return (
    <span className="initiale" style={{ width: taille, height: taille }} aria-hidden>
      {lettre}
    </span>
  );
}

/* ---------- Layout helpers ---------- */

export function EnteteSection({ titre, lien, lienLabel = 'Tout voir', niveau = 2, id }: {
  titre: ReactNode; lien?: string; lienLabel?: ReactNode; niveau?: 2 | 3; id?: string;
}) {
  const H = niveau === 2 ? 'h2' : 'h3';
  return (
    <div className="entete-section">
      <H className="titre-section" id={id}>{titre}</H>
      {lien && (
        <Link href={lien} className="tout-voir">
          <span>{lienLabel}</span>
          <Icon name="chevron-right" size={16} />
        </Link>
      )}
    </div>
  );
}

export type Miette = { label: string; to?: string };

/** Desktop "Retour | A › B › C" bar. */
export function FilAriane({ miettes, className }: { miettes: Miette[]; className?: string }) {
  const router = useRouter();
  return (
    <nav className={cx('fil', 'desktop-only', className)} aria-label="Fil d’Ariane">
      <button type="button" className="fil__retour" onClick={() => revenir(router)}>
        <Icon name="arrow-left" size={16} />
        Retour
      </button>
      <ol>
        {miettes.map((m, i) => (
          <Fragment key={m.label}>
            {i > 0 && <Icon name="chevron-right" size={14} className="fil__sep" />}
            <li>
              {m.to && i < miettes.length - 1 ? (
                <Link href={m.to}>{m.label}</Link>
              ) : (
                <span aria-current={i === miettes.length - 1 ? 'page' : undefined}>{m.label}</span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

export function Sources({ texte, url, titre = 'Sources', className }: { texte: string; url?: string; titre?: string; className?: string }) {
  const contenu = (
    <>
      <span className="sources__icone"><Icon name="library" size={20} /></span>
      <span className="sources__txt">
        <strong>{titre}</strong>
        <span>{texte}</span>
      </span>
      <Icon name="external-link" size={18} className="sources__lien" />
    </>
  );
  return url ? (
    <a className={cx('carte sources', className)} href={url} target="_blank" rel="noopener noreferrer">
      {contenu}
    </a>
  ) : (
    <div className={cx('carte sources', className)}>{contenu}</div>
  );
}

/** Light and dark versions: bright stripes would dazzle at night. */
const MOTIFS = {
  climat: [bandeauClimat.src, bandeauClimatSombre.src],
  'deux-soleils': [bandeauDeuxSoleils.src, bandeauDeuxSoleilsSombre.src],
  nuit: [bandeauNuit.src, bandeauNuitSombre.src],
  'soleil-levant': [bandeauSoleilLevant.src, bandeauSoleilLevantSombre.src],
  lune: [bandeauLune.src, bandeauLuneSombre.src],
};

export type Motif = keyof typeof MOTIFS;

/** Page banner: title, intro and a "Climat" motif panel on the right. */
export function Bandeau({ titre, intro, motif = 'climat', children, etroit, className }: {
  titre: ReactNode; intro?: ReactNode; motif?: Motif; children?: ReactNode; etroit?: boolean; className?: string;
}) {
  return (
    <section className={cx('bandeau', etroit && 'bandeau--etroit', className)}>
      <div className="bandeau__texte">
        <h1 className="bandeau__titre">{titre}</h1>
        {intro && <p className="bandeau__intro">{intro}</p>}
        {children}
      </div>
      <div className="bandeau__motif" aria-hidden>
        <img src={MOTIFS[motif][0]} alt="" loading="lazy" className="en-clair" />
        <img src={MOTIFS[motif][1]} alt="" loading="lazy" className="en-sombre" />
      </div>
    </section>
  );
}

/** Every theme has the same accent: a colour per theme means nothing and could suggest a party. */
export const IconeTheme = ({ theme, size = 20 }: { theme: Theme; size?: number }) => (
  <Icon name={theme.icone} size={size} fill="var(--ic-moutarde)" />
);

/** Themes of one family, in a single card: any number of themes fits. */
export function CarteFamille({ titre, themes }: { titre: string; themes: Theme[] }) {
  return (
    <section className="carte famille">
      <img src={coin56.src} alt="" className="carte-theme__coin" aria-hidden />
      <h3 className="famille__titre">{titre}</h3>
      <ul className="famille__themes">
        {themes.map((t) => (
          <li key={t.id}>
            <Link href={`/comparer/${t.id}`} className="famille__theme">
              <span className="famille__picto"><IconeTheme theme={t} /></span>
              <span className="famille__nom"><strong>{t.titre}</strong><span>{nbSujets(t)}</span></span>
              <Icon name="chevron-right" size={18} className="famille__fleche" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Glossary-aware text ---------- */

const echappe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RE_TERMES = new RegExp(`(^|[^\\p{L}])(${TERMES.map((t) => echappe(t.terme)).join('|')})(?![\\p{L}])`, 'giu');

/** Highlights glossary words (dotted underline); a tap opens the definition without leaving the page. */
export function TexteGlossaire({ children, max = 2 }: { children: string; max?: number }) {
  const { ouvrirMot } = useUI();
  const out: ReactNode[] = [];
  let last = 0;
  let vus = 0;
  const deja = new Set<string>();
  for (const m of children.matchAll(RE_TERMES)) {
    const terme = m[2];
    const start = (m.index ?? 0) + m[1].length;
    const slug = TERMES.find((t) => t.terme.toLowerCase() === terme.toLowerCase())?.slug;
    if (!slug || deja.has(slug) || vus >= max) continue;
    deja.add(slug);
    vus++;
    // "l’" or "d’" stays on the same line as the word that follows
    const article = children.slice(last, start).match(/\S+’$/)?.[0] ?? '';
    out.push(children.slice(last, start - article.length));
    out.push(
      <span key={start} className="insecable">
        {article}
        <button type="button" className="terme" onClick={() => ouvrirMot(slug)} aria-haspopup="dialog">
          {terme}
        </button>
      </span>,
    );
    last = start + terme.length;
  }
  out.push(children.slice(last));
  return <>{out}</>;
}

/** Folding panel: it takes the height of its content, which is only rendered once it has been opened. */
export function Volet({ ouvert, children, ...rest }: { ouvert: boolean } & Omit<ComponentProps<'div'>, 'className'>) {
  const [vu, setVu] = useState(ouvert);
  if (ouvert && !vu) setVu(true);
  return (
    <div {...rest} className={cx('volet', ouvert && 'volet--ouvert')}>
      <div>{vu && children}</div>
    </div>
  );
}

/* ---------- Dialog (bottom sheet on mobile, centered on desktop) ---------- */

type FeuilleProps = {
  onClose: () => void; titre?: ReactNode; surTitre?: string; surIcone?: IconName; children: ReactNode;
  pied?: ReactNode; large?: boolean; className?: string; labelFermer?: string;
};

export function Feuille({ ouvert, ...props }: { ouvert: boolean } & FeuilleProps) {
  return ouvert ? <FeuilleOuverte {...props} /> : null;
}

function FeuilleOuverte({ onClose, titre, surTitre, surIcone, children, pied, large, className, labelFermer = 'Fermer' }: FeuilleProps) {
  const fond = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const titreId = useId();
  useSortie(fond);
  const fermer = useEffectEvent(onClose);
  useLayoutEffect(() => {
    const avant = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusables = () => el?.querySelectorAll<HTMLElement>('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])');
    const debloquer = bloquerDefilement();
    focusables()?.[0]?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); fermer(); } // the page behind must not react to this key
      if (e.key === 'Tab') {
        const f = focusables();
        if (!f?.length) return;
        const first = f[0], lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      debloquer();
      avant?.focus?.({ preventScroll: true });
    };
  }, []);
  return createPortal(
    <div ref={fond} className="feuille-fond" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={cx('feuille', large && 'feuille--large', className)} role="dialog" aria-modal="true" aria-labelledby={titre ? titreId : undefined}>
        <span className="feuille__poignee" aria-hidden />
        <div className="feuille__haut">
          {surTitre && (
            <p className="feuille__sur">
              {surIcone && <Icon name={surIcone} size={16} />}
              {surTitre}
            </p>
          )}
          <BoutonIcone icone="x" label={labelFermer} onClick={onClose} className="feuille__fermer" taille={32} iconeTaille={18} />
        </div>
        {titre && <h2 className="feuille__titre" id={titreId}>{titre}</h2>}
        <div className="feuille__corps">{children}</div>
        {pied && <div className="feuille__pied">{pied}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function BoutonPartager({ titre, variante = 'contour', taille = 'sm', label = 'Partager' }: {
  titre: string; variante?: Variante; taille?: 'md' | 'sm'; label?: string;
}) {
  const { toast } = useUI();
  return (
    <Bouton
      variante={variante}
      taille={taille}
      icone="share-2"
      onClick={async () => {
        const r = await partager(titre);
        if (r === 'copie') toast('Lien copié', 'link');
      }}
    >
      {label}
    </Bouton>
  );
}

export function BoutonGarder({ id, taille = 'sm' }: { id: string; taille?: 'md' | 'sm' }) {
  const { enregistres, basculer } = useStore();
  const { toast } = useUI();
  const garde = enregistres.includes(id);
  return (
    <Bouton
      variante="contour"
      taille={taille}
      icone="bookmark"
      aria-pressed={garde}
      className={garde ? 'btn--garde' : undefined}
      onClick={() => toast(basculer('enregistres', id) ? 'Gardé dans Mon vote' : 'Retiré de Mon vote', 'bookmark')}
    >
      {garde ? 'Enregistré' : 'Enregistrer'}
    </Bouton>
  );
}

export function Vide({ icone = 'search', titre, texte }: { icone?: IconName; titre: string; texte?: string }) {
  return (
    <div className="vide">
      <Icon name={icone} size={28} />
      <p className="vide__titre">{titre}</p>
      {texte && <p>{texte}</p>}
    </div>
  );
}
