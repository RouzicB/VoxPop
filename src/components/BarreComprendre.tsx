// "Choisis un sujet" sidebar shared by the Comprendre pages (D17, D20a, D21).
import { Link } from './Lien';
import { Icon } from './icons/Icon';
import { cx } from '../lib/utils';
import { SUJETS_COMPRENDRE } from '../data/comprendre';

export const TEINTES_SUJETS = ['moutarde', 'rose', 'rose', 'moutarde', 'sauge', 'petrole', 'sauge', 'petrole'];

/** Tint of a Comprendre subject, as in the sidebar. */
export const teinteSujet = (id: string) => TEINTES_SUJETS[Math.max(0, SUJETS_COMPRENDRE.findIndex((s) => s.id === id))];

export function BarreComprendre({ actif, mobile }: { actif: string; mobile?: boolean }) {
  return (
    <div className={cx('barre-comprendre', !mobile && 'desktop-only')}>
      <nav className="carte barre-laterale" aria-label="Choisis un sujet">
        <p className="barre-laterale__titre">Choisis un sujet</p>
        <ul>
          {SUJETS_COMPRENDRE.map((s, i) => (
            <li key={s.id}>
              <Link
                href={s.lien ?? `/comprendre/${s.id}`}
                className={cx('barre-laterale__item', s.id === actif && 'barre-laterale__item--actif')}
                aria-current={s.id === actif ? 'page' : undefined}
              >
                <span className={cx('pastille', `teinte-${TEINTES_SUJETS[i % TEINTES_SUJETS.length]}`)}><Icon name={s.icone} size={18} /></span>
                <span className="barre-laterale__txt"><strong>{s.titre}</strong><span>{s.compteur}</span></span>
                <Icon name="chevron-right" size={18} className="barre-laterale__chevron" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {!mobile && (
        <div className="carte carte-pad encart-methode">
          <p><strong>Comment on choisit</strong></p>
          <p>Les sujets expliquent les règles, jamais les positions des candidats. Chaque vidéo cite ses sources.</p>
        </div>
      )}
    </div>
  );
}
