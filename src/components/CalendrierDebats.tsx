// Debates, D09: the month at a glance. Coming debates light up their card, the live one and the replays open.
import { useState } from 'react';
import { Link } from './Lien';
import { Icon } from './icons/Icon';
import { useBascule } from '../lib/mouvement';
import { cx } from '../lib/utils';
import { AGENDA, DIRECT, MOIS, REPLAYS, dateLongue } from '../data/debats';

type Genre = 'direct' | 'avenir' | 'replay';
const GENRES: Record<Genre, string> = { direct: 'En direct', avenir: 'À venir', replay: 'Replay' };

const DEBATS: Record<string, { id: string; titre: string; genre: Genre; lien?: string }> = Object.fromEntries([
  [DIRECT.jour, { id: DIRECT.id, titre: DIRECT.titre, genre: 'direct', lien: '/debats/direct' }],
  ...AGENDA.map((d) => [d.jour, { id: d.id, titre: d.titre, genre: 'avenir' }]),
  ...REPLAYS.map((r) => [r.jour, { id: r.id, titre: r.titre, genre: 'replay', lien: `/debats/replays/${r.id}` }]),
]);

const MOIS_AVEC_DEBAT = [...new Set(Object.keys(DEBATS).map((j) => j.slice(0, 7)))].sort();
const SEMAINE = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

/** Weeks of "2027-01", from Monday to Sunday. Days of the other months are left out. */
function semaines(mois: string) {
  const [a, m] = mois.split('-').map(Number);
  const vides = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7;
  const jours = new Date(Date.UTC(a, m, 0)).getUTCDate();
  return Array.from({ length: Math.ceil((vides + jours) / 7) }, (_, s) =>
    Array.from({ length: 7 }, (_, j) => { const n = s * 7 + j - vides + 1; return n > 0 && n <= jours ? n : 0; }));
}

export function CalendrierDebats({ vise, onVise, onChoix }: { vise?: string; onVise: (id?: string) => void; onChoix: (id: string) => void }) {
  const [i, setI] = useState(() => MOIS_AVEC_DEBAT.indexOf(AGENDA[0].jour.slice(0, 7)));
  const mois = MOIS_AVEC_DEBAT[i];
  const bascule = useBascule(mois);
  return (
    <div className="carte calendrier">
      <div className="calendrier__tete">
        <h3 aria-live="polite">{MOIS[Number(mois.slice(5)) - 1]} {mois.slice(0, 4)}</h3>
        <button type="button" className="btn-icone" aria-label="Mois précédent" disabled={i === 0} onClick={() => setI(i - 1)}><Icon name="chevron-right" size={20} style={{ transform: 'rotate(180deg)' }} /></button>
        <button type="button" className="btn-icone" aria-label="Mois suivant" disabled={i === MOIS_AVEC_DEBAT.length - 1} onClick={() => setI(i + 1)}><Icon name="chevron-right" size={20} /></button>
      </div>
      <table key={mois} className={bascule}>
        <thead>
          <tr>{SEMAINE.map((j) => <th key={j} scope="col"><span aria-hidden>{j.slice(0, 3)}</span><span className="sr-only">{j}</span></th>)}</tr>
        </thead>
        <tbody>
          {semaines(mois).map((s, k) => (
            <tr key={k}>
              {s.map((n, j) => {
                if (!n) return <td key={j} />;
                const jour = `${mois}-${String(n).padStart(2, '0')}`;
                const d = DEBATS[jour];
                if (!d) return <td key={j}>{n}</td>;
                const attributs = {
                  className: cx('calendrier__jour', `calendrier__jour--${d.genre}`, d.id === vise && 'calendrier__jour--vise'),
                  'aria-label': `${dateLongue(jour)}, ${GENRES[d.genre].toLowerCase()} : ${d.titre}`,
                };
                const contenu = <><strong>{n}</strong><span>{GENRES[d.genre]}</span></>;
                return (
                  <td key={j}>
                    {d.lien
                      ? <Link href={d.lien} {...attributs}>{contenu}</Link>
                      : <button type="button" {...attributs} onClick={() => onChoix(d.id)} onMouseEnter={() => onVise(d.id)} onMouseLeave={() => onVise()}>{contenu}</button>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="calendrier__legende" aria-hidden>
        {(Object.keys(GENRES) as Genre[]).map((g) => <li key={g}><span className={`calendrier__jour--${g}`} />{GENRES[g]}</li>)}
      </ul>
    </div>
  );
}
