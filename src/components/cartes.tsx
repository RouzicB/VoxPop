// Content cards shared by several pages: video, short, candidate and proposal cards.
import { Link } from './Lien';
import { Icon } from './icons/Icon';
import { Portrait, TexteGlossaire } from './ui';
import { partirDuPortrait } from '../lib/mouvement';
import { cx } from '../lib/utils';
import { duree, dureeLongue, type Short, type Video } from '../data/comprendre';
import { ageEtFonction, nomComplet, partiDe, type Candidat } from '../data/candidats';
import { PAS_DE_PROPOSITION } from '../data/themes';

export function CarteVideo({ video, statut, numero, horizontal }: {
  video: Video; statut?: 'vue' | 'en-cours'; numero?: number; horizontal?: boolean;
}) {
  return (
    <Link href={`/decryptages/${video.id}`} className={cx('carte-video', horizontal && 'carte-video--h')}>
      <span className="carte-video__vignette">
        {video.image ? <img src={video.image} alt="" loading="lazy" decoding="async" /> : <span className="damier-vignette" />}
        <span className="carte-video__voile" aria-hidden />
        <span className="duree">{duree(video.duree)}</span>
        {statut === 'en-cours' && <span className="carte-video__progres" aria-hidden><span /></span>}
      </span>
      <span className="carte-video__txt">
        <span className="carte-video__tag mobile-only">{video.tag}</span>
        <strong>{video.titre}</strong>
        {numero ? (
          <span className="carte-video__suivi">
            Vidéo {numero}
            {statut && (
              <span className={cx('carte-video__statut', `carte-video__statut--${statut}`)}>
                <Icon name={statut === 'vue' ? 'check' : 'circle-play'} size={12} strokeWidth={2.2} fill="none" />
                {statut === 'vue' ? 'Vue' : 'En cours'}
              </span>
            )}
          </span>
        ) : (
          <span>{dureeLongue(video.duree)}, sous-titrée</span>
        )}
      </span>
    </Link>
  );
}

export function CarteShort({ short, petite }: { short: Short; petite?: boolean }) {
  return (
    <Link href={`/shorts/${short.id}`} className={cx('carte-short', petite && 'carte-short--petite')}>
      <img src={short.image} alt="" loading="lazy" decoding="async" />
      <span className="carte-short__voile" aria-hidden />
      <span className="duree">{duree(short.duree)}</span>
      <strong className="carte-short__titre">{short.titre}</strong>
    </Link>
  );
}

/** officiel: opens the official text of this proposal. */
export function CarteProposition({ candidat, texte, lien, compacte, officiel }: {
  candidat: Candidat; texte: string | null; lien?: string; compacte?: boolean; officiel?: () => void;
}) {
  const p = partiDe(candidat);
  const corps = (
    <>
      <span className="carte-prop__haut">
        <Portrait src={candidat.photo} taille={44} />
        <span className="carte-prop__qui">
          <strong>{nomComplet(candidat)}</strong>
          <span>{compacte && `${candidat.age} ans, `}{p.nom}</span>
        </span>
        <img src={p.embleme} alt={p.sigle} className="embleme" width={28} height={28} loading="lazy" />
      </span>
      <span className="carte-prop__trait" aria-hidden />
      <span className={cx('carte-prop__texte', !texte && 'muet')}>{texte ? <TexteGlossaire>{texte}</TexteGlossaire> : PAS_DE_PROPOSITION}</span>
      {lien && texte && (
        <span className="carte-prop__bas">
          <span className="carte-prop__details">Détails <Icon name="chevron-right" size={16} /></span>
          {officiel && (
            <button type="button" className="carte-prop__officiel" aria-haspopup="dialog" onClick={officiel}>
              <Icon name="file-text" size={16} /> Texte officiel<span className="sr-only"> de {nomComplet(candidat)}</span>
            </button>
          )}
        </span>
      )}
    </>
  );
  // The card is a link only when no glossary button sits inside (nested interactive elements are not allowed).
  return lien && texte ? (
    <article className="carte carte-prop carte-prop--lien">
      <Link href={lien} className="carte-prop__cible" aria-label={`${nomComplet(candidat)} : voir la proposition`} />
      {corps}
    </article>
  ) : (
    <article className="carte carte-prop">{corps}</article>
  );
}

export function CarteCandidat({ candidat }: { candidat: Candidat }) {
  const p = partiDe(candidat);
  return (
    <Link href={`/candidats/${candidat.id}`} className="carte-candidat" onClick={(e) => partirDuPortrait(e.currentTarget)}>
      <span className="carte-candidat__photo">
        <Portrait src={candidat.photo} taille={120} className="arche" />
        <img src={p.embleme} alt={p.sigle} className="embleme carte-candidat__embleme" width={30} height={30} loading="lazy" />
      </span>
      <strong>{nomComplet(candidat)}</strong>
      <span className="carte-candidat__parti">{p.nom}</span>
      <span className="carte-candidat__role">{ageEtFonction(candidat)}</span>
    </Link>
  );
}
