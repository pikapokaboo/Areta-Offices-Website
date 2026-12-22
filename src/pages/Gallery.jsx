import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useStore } from '../services/store';
import Img from '../components/ui/Img';
import PageHero from '../components/ui/PageHero';
import CtaBand from '../components/sections/CtaBand';

export default function Gallery() {
  const gallery = useStore((s) => s.site.gallery);
  const [index, setIndex] = useState(null);
  const close = useCallback(() => setIndex(null), []);
  const go = useCallback((d) => setIndex((i) => (i + d + gallery.length) % gallery.length), [gallery.length]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [index, close, go]);

  return (
    <>
      <PageHero title="Gallery" subtitle="Take a look around Areta Fitted Offices." slot="galleryBanner" crumbs={[{ label: 'Gallery' }]} />
      <section className="section">
        <div className="container gallery">
          {gallery.map((g, i) => (
            <button key={g.id ?? g.src} className={`gallery__item ${i % 5 === 0 ? 'gallery__item--wide' : ''}`} onClick={() => setIndex(i)}>
              <Img src={g.src} alt={g.caption} loading="lazy" />
              <span>{g.caption}</span>
            </button>
          ))}
        </div>
      </section>

      {index !== null && gallery[index] && (
        <div className="lightbox" onClick={close} role="dialog" aria-modal="true" aria-label={gallery[index].caption}>
          <button className="lightbox__close" onClick={close} aria-label="Close">
            <X size={28} />
          </button>
          <button className="lightbox__nav lightbox__nav--prev" onClick={(e) => (e.stopPropagation(), go(-1))} aria-label="Previous">
            <ChevronLeft size={32} />
          </button>
          <figure onClick={(e) => e.stopPropagation()}>
            <Img src={gallery[index].src} alt={gallery[index].caption} />
            <figcaption>
              {gallery[index].caption} <span>{index + 1} / {gallery.length}</span>
            </figcaption>
          </figure>
          <button className="lightbox__nav lightbox__nav--next" onClick={(e) => (e.stopPropagation(), go(1))} aria-label="Next">
            <ChevronRight size={32} />
          </button>
        </div>
      )}
      <CtaBand />
    </>
  );
}
