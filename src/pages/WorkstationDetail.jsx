import { Link, useParams } from 'react-router';
import { ArrowRight, Check, Phone } from 'lucide-react';
import { useStore } from '../services/store';
import { workstationTypes } from '../data/seed';
import { AMENITIES } from '../components/sections/Amenities';
import PageHero from '../components/ui/PageHero';
import SuiteTable from '../components/sections/SuiteTable';
import WorkstationCard from '../components/sections/WorkstationCard';
import CtaBand from '../components/sections/CtaBand';
import NotFound from './NotFound';
import { summariseSuites } from '../lib/format';
import { useSiteImage } from '../services/media';

export default function WorkstationDetail() {
  const { slug } = useParams();
  const suites = useStore((s) => s.suites);
  const phone = useStore((s) => s.content.contact.phone);
  const type = workstationTypes.find((t) => t.slug === slug);
  const image = useSiteImage(`ws-${type?.id}`);
  if (!type) return <NotFound />;

  const ofType = suites.filter((s) => s.category === type.id);
  const others = workstationTypes.filter((t) => t.id !== type.id);
  const stats = summariseSuites(suites);

  return (
    <>
      <PageHero title={type.title} subtitle={type.tagline} slot={`ws-${type.id}`} crumbs={[{ label: 'Workstations', to: '/workstations' }, { label: type.shortTitle }]} />

      <section className="section">
        <div className="container detail">
          <div className="detail__main">
            {image && <img className="detail__img" src={image} alt={type.title} />}
            {type.description.map((p, i) => (
              <p key={i} className={i === 0 ? 'lead' : ''}>
                {p}
              </p>
            ))}
            <h3 className="mt-lg">Office suite facilities</h3>
            <ul className="checklist checklist--2col">
              {AMENITIES.map((a) => (
                <li key={a.title}>
                  <Check size={18} /> {a.text}
                </li>
              ))}
            </ul>
          </div>
          <aside className="detail__aside">
            <div className="card sticky">
              <h3>Suites of this size</h3>
              <p className="muted small">
                {stats[type.id]?.available ?? 0} of {ofType.length} currently available
              </p>
              <ul className="mini-suites">
                {ofType.map((s) => (
                  <li key={s.id}>
                    <span>
                      <strong>{s.number}</strong> · {s.type}
                    </span>
                    <span className={s.status === 'Available' ? 'text-green' : 'muted'}>{s.status}</span>
                  </li>
                ))}
              </ul>
              <Link to="/book-a-tour" className="btn btn--primary btn--block">
                Book a tour
              </Link>
              <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn btn--ghost btn--block">
                <Phone size={16} /> {phone}
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section--tinted">
        <div className="container">
          <h2 className="h3">Pricing &amp; availability</h2>
          <SuiteTable suites={ofType} showView={false} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row-between">
            <h2 className="h3">Other workstations</h2>
            <Link to="/workstations" className="link-arrow">
              All workstations <ArrowRight size={16} />
            </Link>
          </div>
          <div className="ws-grid ws-grid--3">
            {others.map((t) => (
              <WorkstationCard key={t.id} type={t} stats={stats[t.id]} />
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
