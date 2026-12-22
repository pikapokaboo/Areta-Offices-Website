import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useStore } from '../../services/store';
import SectionHeading from '../ui/SectionHeading';
import Avatar from '../ui/Avatar';

export default function Testimonials() {
  const testimonials = useStore((s) => s.content.testimonials);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;

  useEffect(() => {
    if (paused || count < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(t);
  }, [paused, count]);

  if (!count) return null;
  const current = testimonials[index % count];
  const go = (d) => setIndex((i) => (i + d + count) % count);

  return (
    <section className="section section--tinted">
      <div className="container">
        <SectionHeading eyebrow="Testimonials" title="What our licensees say" />
        <div className="testimonial" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <Quote className="testimonial__mark" size={48} />
          <blockquote key={current.id}>{current.quote}</blockquote>
          <div className="testimonial__who">
            <Avatar name={current.name} size={44} />
            <div>
              <strong>{current.name}</strong>
              <span>
                {current.role}
                {current.role && current.company ? ', ' : ''}
                {current.company}
              </span>
            </div>
          </div>
          {count > 1 && (
            <div className="testimonial__nav">
              <button className="icon-btn icon-btn--round" onClick={() => go(-1)} aria-label="Previous testimonial">
                <ChevronLeft size={20} />
              </button>
              <div className="dots">
                {testimonials.map((t, i) => (
                  <button
                    key={t.id}
                    className={`dot ${i === index % count ? 'dot--active' : ''}`}
                    onClick={() => setIndex(i)}
                    aria-label={`Testimonial ${i + 1}`}
                  />
                ))}
              </div>
              <button className="icon-btn icon-btn--round" onClick={() => go(1)} aria-label="Next testimonial">
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
