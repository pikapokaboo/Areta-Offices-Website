import { Link } from 'react-router';
import { ArrowRight, Bus, Check, MapPin, TrainFront } from 'lucide-react';
import { useStore } from '../services/store';
import PageHero from '../components/ui/PageHero';
import SectionHeading from '../components/ui/SectionHeading';
import Amenities from '../components/sections/Amenities';
import CtaBand from '../components/sections/CtaBand';
import { IMG } from '../lib/assets';

const INCLUDED = [
  'Basic rent',
  'Fit-out & furnishing',
  'Cleaning & maintenance',
  'Air-conditioning & utilities',
  'Security (RFID access & CCTV)',
  'Shared amenities & meeting rooms',
];

const SHARED = ['RFID secured access', 'Visitor lounges', 'Meeting rooms', 'Pantry', 'Communal work zone with stationery & office tools', 'Bathrooms & shower facilities'];

export default function About() {
  const contact = useStore((s) => s.content.contact);
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(contact.mapQuery)}&output=embed`;

  return (
    <>
      <PageHero
        title="A cross between traditional bare and fully serviced office space."
        subtitle="Ready-to-use private suites at The Octagon, right above Telok Ayer MRT."
        image={IMG + 'octagon-palms.jpg'}
        crumbs={[{ label: 'About us' }]}
      />

      <section className="section">
        <div className="container split">
          <div className="split__text">
            <span className="eyebrow">Fitted offices, explained</span>
            <h2>Move in with minimal setup. Pay only for the space you need.</h2>
            <p className="lead">
              Areta Fitted Offices are renovated, pre-furnished, pre-fitted and pre-cabled office suites within a large managed
              workspace, ready to occupy with minimal setting up.
            </p>
            <p>
              They're ideal for small businesses and start-ups, and work equally well as a permanent, overflow or branch office.
              As you grow, upgrade to a larger suite or combine adjoining suites without the hassle of moving.
            </p>
            <div className="info-pills">
              <span>Fixed 12-month leases</span>
              <span>No GST</span>
              <span>24/7 access</span>
            </div>
          </div>
          <div className="card included">
            <h3>Your monthly fee includes</h3>
            <ul className="checklist">
              {INCLUDED.map((i) => (
                <li key={i}>
                  <Check size={18} /> {i}
                </li>
              ))}
            </ul>
            <p className="muted small">Tenants arrange their own telephone and internet subscriptions.</p>
          </div>
        </div>
      </section>

      <section className="section section--tinted">
        <div className="container">
          <SectionHeading eyebrow="Amenities" title="Everything you need, already in place" />
          <Amenities />
          <div className="shared-list">
            <h4>Shared facilities</h4>
            <div className="info-pills">
              {SHARED.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="split__text">
            <span className="eyebrow">Location</span>
            <h2>Right in the heart of Shenton Way CBD</h2>
            <p className="lead">
              {contact.addressLine1} {contact.addressLine2}. The Octagon sits directly above Telok Ayer MRT station, close to
              financial institutions, hotels, gyms and eateries.
            </p>
            <ul className="transport">
              <li>
                <TrainFront size={20} />
                <span>
                  <strong>3 min</strong> walk to Telok Ayer MRT
                </span>
              </li>
              <li>
                <TrainFront size={20} />
                <span>
                  <strong>5 min</strong> walk to Raffles Place &amp; Tanjong Pagar MRT
                </span>
              </li>
              <li>
                <Bus size={20} />
                <span>
                  <strong>1 min</strong> walk to the nearest bus stop
                </span>
              </li>
            </ul>
            <a
              className="link-arrow"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.mapQuery)}`}
              target="_blank"
              rel="noreferrer"
            >
              <MapPin size={16} /> Open in Google Maps <ArrowRight size={16} />
            </a>
          </div>
          <div className="map">
            <iframe title="Map of The Octagon, 105 Cecil Street" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </section>

      <CtaBand title="Let our team show you around." text="Book a tour of our premium spaces. It only takes a minute." />

      <div className="container center section--tight">
        <Link to="/workstations" className="link-arrow">
          Browse our workstations <ArrowRight size={16} />
        </Link>
      </div>
    </>
  );
}
