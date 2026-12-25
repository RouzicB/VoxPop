import { Icon } from './icons/Icon';
import { cx, useHydrate } from '../lib/utils';
import { useUI } from '../state/ui';
import { motDuJour } from '../data/glossaire';

/** The word changes every day: the pre-rendered page keeps its place until the date is known. */
export function useMotDuJour() {
  const hydrate = useHydrate();
  return { mot: motDuJour(hydrate ? new Date() : new Date(0)), attente: !hydrate && 'attente-visite' };
}

export function MotDuJour() {
  const { mot, attente } = useMotDuJour();
  const { ouvrirMot } = useUI();
  return (
    <section className={cx('carte carte-pad mot-du-jour-fil', attente)} aria-labelledby="h-mot-jour">
      <p className="surtitre"><Icon name="book-open" size={16} /> Mot du jour</p>
      <h2 id="h-mot-jour">{mot.mot}</h2>
      <p>{mot.court}</p>
      <button type="button" className="lien-fleche" onClick={() => ouvrirMot(mot.slug)} aria-haspopup="dialog">Lire la définition <Icon name="arrow-right" size={16} /></button>
    </section>
  );
}
