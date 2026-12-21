import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { IMG } from '../../lib/assets';

/** Banner at the top of inner pages, with breadcrumbs. */
export default function PageHero({ title, subtitle, image = IMG + 'main-building.jpg', crumbs = [] }) {
  return (
    <section className="page-hero" style={{ '--hero-img': `url(${image})` }}>
      <div className="container page-hero__inner">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label}>
              <ChevronRight size={14} />
              {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  );
}
