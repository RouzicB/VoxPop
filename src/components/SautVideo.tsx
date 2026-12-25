import { Icon } from './icons/Icon';
import type { Saut } from '../lib/lecture';

/** "+5 s" on the side of the video that was tapped. */
export function SautVideo({ saut }: { saut: Saut | null }) {
  return (
    <span className="saut-video" role="status">
      {saut && (
        <span key={`${saut.sens}-${saut.n}`} className={`saut-video__bulle saut-video__bulle--${saut.sens > 0 ? 'avant' : 'arriere'}`}>
          <Icon name={saut.sens > 0 ? 'chevrons-right' : 'chevrons-left'} size={26} color="#fffbf5" strokeWidth={2.4} />
          {saut.sens > 0 ? '+' : '−'}{saut.total} s
        </span>
      )}
    </span>
  );
}
