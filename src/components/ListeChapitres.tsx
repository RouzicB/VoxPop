// Chapters of a video: a picture, a title and a start time. Used by the explainers and the debate replays.
import type { Chapitre } from '../data/chapitres';
import { cx } from '../lib/utils';

/** t: position of the player. The chapter at this position is highlighted, and labelled with `etiquette`. */
export function ListeChapitres({ chapitres, t, aller, etiquette }: { chapitres: Chapitre[]; t: number; aller: (secondes: number) => void; etiquette?: string }) {
  const actif = chapitres.findLast((c) => c.secondes <= t) ?? chapitres[0];
  return (
    <ol className="chapitres__liste">
      {chapitres.map((c) => (
        <li key={c.t}>
          <button type="button" className={cx('chapitre', c === actif && 'chapitre--actif')} onClick={() => aller(c.secondes)} aria-current={c === actif ? 'true' : undefined}>
            <img src={c.image} alt="" loading="lazy" decoding="async" />
            <span>
              <strong>{c.titre}</strong>
              <span className="chapitre__bas">
                <span className="chapitre__t">{c.t}</span>
                {etiquette && c === actif && <span className="etiquette etiquette--moutarde">{etiquette}</span>}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
