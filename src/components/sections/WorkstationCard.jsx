import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { formatPrice } from '../../lib/format';
import { useSiteImage } from '../../services/media';

export default function WorkstationCard({ type, stats }) {
  const available = stats?.available ?? 0;
  const image = useSiteImage(`ws-${type.id}`);
  return (
    <Link to={`/workstations/${type.slug}`} className="ws-card">
      <div className="ws-card__img">
        {image && <img src={image} alt={type.title} loading="lazy" />}
        <span className={`badge ${available ? 'badge--green' : 'badge--muted'}`}>
          {available ? `${available} available` : 'Fully occupied'}
        </span>
      </div>
      <div className="ws-card__body">
        <h3>{type.shortTitle}</h3>
        <p className="ws-card__sub">{type.title.replace(/^[\d-]+ Workstations /, '')}</p>
        <p>{type.summary}</p>
        <div className="ws-card__foot">
          <span>{stats?.from ? <>From <strong>{formatPrice(stats.from)}</strong>/mo</> : 'Enquire for pricing'}</span>
          <span className="ws-card__go">
            View <ArrowRight size={16} />
          </span>
        </div>
      </div>
    </Link>
  );
}
