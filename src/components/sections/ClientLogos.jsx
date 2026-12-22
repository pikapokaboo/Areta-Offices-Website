import { useStore } from '../../services/store';
import Img from '../ui/Img';
import SectionHeading from '../ui/SectionHeading';

/** Infinite, pausable logo marquee (pure CSS). The list is doubled for a seamless loop. */
export default function ClientLogos() {
  const clients = useStore((s) => s.site.clients);
  if (!clients.length) return null;
  return (
    <section className="section section--tint">
      <div className="container">
        <SectionHeading eyebrow="Our licensees" title="Some companies which have placed their trust in us">
          Our fitted offices suit many types of businesses, and the community creates a platform for networking and
          collaboration.
        </SectionHeading>
      </div>
      <div className="marquee" aria-label="Client logos">
        <div className="marquee__track">
          {[...clients, ...clients].map((c, i) => (
            <a
              className="marquee__item"
              key={i}
              href={c.url || undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-hidden={i >= clients.length}
              tabIndex={i >= clients.length ? -1 : undefined}
              title={c.name}
            >
              <Img src={c.logo} alt={i < clients.length ? c.name : ''} loading="lazy" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
