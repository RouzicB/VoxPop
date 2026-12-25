// "Choisis un sujet" sidebar shared by the Comprendre pages (D17, D20a, D21).
import { Link } from './Lien';
import { Icon } from './icons/Icon';
import { cx } from '../lib/utils';
import { SHORTS, SUJETS_COMPRENDRE, SUJETS_LECTURE, SUJETS_VIDEO, type SujetComprendre } from '../data/comprendre';

export const TEINTES_SUJETS = ['moutarde', 'rose', 'rose', 'moutarde', 'sauge', 'petrole', 'sauge', 'petrole'];

/** Tint of a Comprendre subject, as in the sidebar. */
export const teinteSujet = (id: string) => TEINTES_SUJETS[Math.max(0, SUJETS_COMPRENDRE.findIndex((s) => s.id === id))];

function Lien({ s, actif }: { s: SujetComprendre; actif: boolean }) {
  return (
    <li>
      <Link href={s.lien ?? `/comprendre/${s.id}`} className={cx('barre-laterale__item', actif && 'barre-laterale__item--actif')} aria-current={actif ? 'page' : undefined}>
        <span className={cx('pastille', `teinte-${teinteSujet(s.id)}`)}><Icon name={s.icone} size={18} /></span>
        <span className="barre-laterale__txt"><strong>{s.titre}</strong><span>{s.compteur}</span></span>
        <Icon name="chevron-right" size={18} className="barre-laterale__chevron" />
      </Link>
    </li>
  );
}

export function BarreComprendre({ actif, mobile }: { actif: string; mobile?: boolean }) {
  return (
    <div className={cx('barre-comprendre', !mobile && 'desktop-only')}>
      <nav className="carte barre-laterale" aria-label="Choisis un sujet">
        <h2 className="barre-laterale__titre"><Icon name="circle-play" size={18} /> À regarder</h2>
        <ul>
          {SUJETS_VIDEO.map((s) => <Lien key={s.id} s={s} actif={s.id === actif} />)}
          <li>
            <Link href="/shorts" className="barre-laterale__item">
              <span className="pastille teinte-rose"><Icon name="play" size={18} /></span>
              <span className="barre-laterale__txt"><strong>Shorts</strong><span>{SHORTS.length} vidéos courtes</span></span>
              <Icon name="chevron-right" size={18} className="barre-laterale__chevron" />
            </Link>
          </li>
        </ul>
        <h2 className="barre-laterale__titre"><Icon name="book-open" size={18} /> À lire</h2>
        <ul>
          {SUJETS_LECTURE.map((s) => <Lien key={s.id} s={s} actif={s.id === actif} />)}
        </ul>
        <h2 className="barre-laterale__titre"><Icon name="lightbulb" size={18} /> À toi de jouer</h2>
        <ul>
          <li>
            <Link href="/quiz" className={cx('barre-laterale__item', actif === 'quiz' && 'barre-laterale__item--actif')} aria-current={actif === 'quiz' ? 'page' : undefined}>
              <span className="pastille teinte-terracotta"><Icon name="message-circle-question" size={18} /></span>
              <span className="barre-laterale__txt"><strong>Teste tes connaissances</strong><span>Quiz de 10 questions</span></span>
              <Icon name="chevron-right" size={18} className="barre-laterale__chevron" />
            </Link>
          </li>
        </ul>
      </nav>
      {!mobile && (
        <div className="carte carte-pad encart-methode">
          {actif === 'quiz' ? (
            <>
              <p><strong>D’où viennent les questions</strong></p>
              <p>Des programmes des candidats, avec autant de questions pour chacun. Les réponses mènent à la source.</p>
            </>
          ) : (
            <>
              <p><strong>Comment on choisit</strong></p>
              <p>Les sujets expliquent les règles, jamais les positions des candidats. Chaque vidéo cite ses sources.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
