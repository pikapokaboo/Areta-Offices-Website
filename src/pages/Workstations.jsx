import { useMemo } from 'react';
import { Link } from 'react-router';
import { useStore } from '../services/store';
import { summariseSuites } from '../lib/format';
import { workstationTypes } from '../data/seed';
import PageHero from '../components/ui/PageHero';
import SectionHeading from '../components/ui/SectionHeading';
import WorkstationCard from '../components/sections/WorkstationCard';
import CtaBand from '../components/sections/CtaBand';
import { IMG } from '../lib/assets';

export default function Workstations() {
  const suites = useStore((s) => s.suites);
  const stats = useMemo(() => summariseSuites(suites), [suites]);

  return (
    <>
      <PageHero
        title="Workspaces. We made it simple."
        subtitle={`${suites.length} private office suites, from 1 to 11 workstations.`}
        image={IMG + 'corridor.jpg'}
        crumbs={[{ label: 'Workstations' }]}
      />
      <section className="section">
        <div className="container">
          <SectionHeading title="Choose the size that fits your team">
            Internal suites are cost-effective and private; window suites add natural light and city views. Every suite is
            fully fitted and ready to move into.
          </SectionHeading>
          <div className="ws-grid">
            {workstationTypes.map((t) => (
              <WorkstationCard key={t.id} type={t} stats={stats[t.id]} />
            ))}
          </div>
          <div className="center mt-lg">
            <Link to="/pricing-and-availability" className="btn btn--primary">
              Check pricing &amp; availability
            </Link>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
