import { clients } from '../../data/seed';
import SectionHeading from '../ui/SectionHeading';

/** Infinite, pausable logo marquee (pure CSS). The list is doubled for a seamless loop. */
export default function ClientLogos() {
  return (
    <section className="section section--sky">
      <div className="container">
        <SectionHeading eyebrow="Our tenants" title="Some companies which have placed their trust in us">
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
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-hidden={i >= clients.length}
              tabIndex={i >= clients.length ? -1 : undefined}
              title={c.name}
            >
              <img src={c.logo} alt={i < clients.length ? c.name : ''} loading="lazy" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
