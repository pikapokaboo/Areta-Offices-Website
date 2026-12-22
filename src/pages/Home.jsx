import { useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight, CalendarCheck, Clock, DoorOpen, TrainFront } from 'lucide-react';
import { useStore } from '../services/store';
import { useAuth } from '../context/AuthContext';
import { can } from '../lib/roles';
import { summariseSuites } from '../lib/format';
import { workstationTypes } from '../data/seed';
import SectionHeading from '../components/ui/SectionHeading';
import Amenities from '../components/sections/Amenities';
import WorkstationCard from '../components/sections/WorkstationCard';
import Testimonials from '../components/sections/Testimonials';
import ClientLogos from '../components/sections/ClientLogos';
import CtaBand from '../components/sections/CtaBand';
import { useSiteImage } from '../services/media';

export default function Home() {
  const content = useStore((s) => s.content);
  const suites = useStore((s) => s.suites);
  const rooms = useStore((s) => s.rooms);
  const { user } = useAuth();
  const stats = useMemo(() => summariseSuites(suites), [suites]);
  const availableTotal = suites.filter((s) => s.status === 'Available').length;
  const activeRooms = rooms.filter((r) => r.active);
  const heroImg = useSiteImage('homeHero');
  const introImg = useSiteImage('homeIntro');
  const insetImg = useSiteImage('homeIntroInset');
  const meetingImg = useSiteImage('homeMeeting');

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero__bg" aria-hidden style={heroImg ? { '--hero-img': `url("${heroImg}")` } : undefined} />
        <div className="container hero__inner">
          <span className="hero__eyebrow">
            <span className="pulse" /> {availableTotal} suite{availableTotal === 1 ? '' : 's'} available now
          </span>
          <h1>
            {content.hero.title}
            <br />
            <span>{content.hero.subtitle}</span>
          </h1>
          <p className="hero__tagline">{content.hero.tagline}</p>
          <div className="hero__actions">
            <Link to="/pricing-and-availability" className="btn btn--primary btn--lg">
              View availability <ArrowRight size={18} />
            </Link>
            <Link to="/book-a-tour" className="btn btn--outline-white btn--lg">
              Book a tour
            </Link>
          </div>
        </div>
      </section>

      <div className="container hero-stats-wrap">
        <div className="hero__stats">
          <div>
            <DoorOpen size={22} />
            <strong>{suites.length}</strong>
            <span>private office suites</span>
          </div>
          <div>
            <TrainFront size={22} />
            <strong>3 min</strong>
            <span>walk to Telok Ayer MRT</span>
          </div>
          <div>
            <Clock size={22} />
            <strong>24/7</strong>
            <span>secure access</span>
          </div>
          <div>
            <CalendarCheck size={22} />
            <strong>Free</strong>
            <span>meeting rooms for licensees</span>
          </div>
        </div>
      </div>


      {/* ── Intro ── */}
      <section className="section">
        <div className="container split">
          <div className="split__text">
            <span className="eyebrow">About Areta</span>
            <h2>We believe a space is what you make of it.</h2>
            <p className="lead">{content.intro}</p>
            <p className="lead">
              A cross between a traditional bare office and a fully serviced one: renovated, pre-furnished, pre-fitted and
              pre-cabled suites you can move into with minimal setup, paying only for the space you need.
            </p>
            <Link to="/fitted-offices" className="link-arrow">
              More about us <ArrowRight size={16} />
            </Link>
          </div>
          <div className="split__media split__media--inset">
            {introImg && <img src={introImg} alt="A fitted window office suite" loading="lazy" />}
            {insetImg && <img className="split__media-inset" src={insetImg} alt="A workstation by the window" loading="lazy" />}
          </div>
        </div>
      </section>

      {/* ── Amenities ── */}
      <section className="section section--tinted">
        <div className="container">
          <SectionHeading eyebrow="Your comfort is our priority" title="Our core amenities">
            Everything a growing business needs is already in place. Rent, fit-out, furnishing, cleaning, utilities and security
            all come in one monthly fee.
          </SectionHeading>
          <Amenities />
        </div>
      </section>

      {/* ── Workspaces ── */}
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Workspaces. We made it simple." title={`${suites.length} office suites for your selection`} />
          <div className="ws-grid">
            {workstationTypes.map((t) => (
              <WorkstationCard key={t.id} type={t} stats={stats[t.id]} />
            ))}
          </div>
          <div className="center mt-lg">
            <Link to="/pricing-and-availability" className="btn btn--ghost">
              See full pricing &amp; availability
            </Link>
          </div>
        </div>
      </section>

      {/* ── Meeting rooms ── */}
      <section className="section section--dark">
        <div className="container split split--reverse">
          <div className="split__text">
            <span className="eyebrow eyebrow--light">For licensees</span>
            <h2>Meeting rooms, booked in seconds.</h2>
            <p className="lead">
              Licensees get free use of our {activeRooms.length} meeting spaces, around the clock. Check live availability and book
              online, with no phone calls and no double bookings.
            </p>
            <ul className="room-chips">
              {activeRooms.map((r) => (
                <li key={r.id}>
                  <strong>{r.name}</strong> <span>up to {r.capacity} people</span>
                </li>
              ))}
            </ul>
            {can(user, 'book') ? (
              <Link to="/dashboard/book" className="btn btn--primary">
                Book a meeting room <ArrowRight size={18} />
              </Link>
            ) : (
              <Link to={user ? '/dashboard' : '/login'} className="btn btn--primary">
                Licensee sign in <ArrowRight size={18} />
              </Link>
            )}
          </div>
          <div className="split__media">
            {meetingImg && <img src={meetingImg} alt="Meeting room at Areta" loading="lazy" />}
          </div>
        </div>
      </section>

      <Testimonials />
      <ClientLogos />
      <CtaBand />
    </>
  );
}
