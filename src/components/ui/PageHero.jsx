import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { useImageSrc, useSiteImage } from '../../services/media';

/**
 * Banner at the top of inner pages, with breadcrumbs.
 * `slot` picks an editable photo (see IMAGE_SLOTS); `image` overrides it with a specific src.
 */
export default function PageHero({ title, subtitle, slot = 'defaultBanner', image, crumbs = [] }) {
  const fromSlot = useSiteImage(slot);
  const fromImage = useImageSrc(image);
  const src = image ? fromImage : fromSlot;
  return (
    <section className="page-hero" style={src ? { '--hero-img': `url("${src}")` } : undefined}>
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
