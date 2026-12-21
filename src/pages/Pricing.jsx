import { useMemo, useState } from 'react';
import { BadgePercent, CalendarClock } from 'lucide-react';
import { useStore } from '../services/store';
import { formatDate } from '../lib/format';
import { workstationTypes } from '../data/seed';
import PageHero from '../components/ui/PageHero';
import SuiteTable from '../components/sections/SuiteTable';
import CtaBand from '../components/sections/CtaBand';
import { IMG } from '../lib/assets';

export default function Pricing() {
  const suites = useStore((s) => s.suites);
  const updatedAt = useStore((s) => s.suitesUpdatedAt);
  const note = useStore((s) => s.content.pricingNote);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [type, setType] = useState('All');
  const [size, setSize] = useState('All');

  const filtered = useMemo(
    () =>
      suites
        .filter((s) => !onlyAvailable || s.status === 'Available')
        .filter((s) => type === 'All' || s.type === type)
        .filter((s) => size === 'All' || s.category === size)
        // Available suites first, then by number.
        .sort((a, b) => (a.status === 'Available' ? 0 : 1) - (b.status === 'Available' ? 0 : 1) || a.number.localeCompare(b.number)),
    [suites, onlyAvailable, type, size],
  );
  const availableCount = suites.filter((s) => s.status === 'Available').length;

  return (
    <>
      <PageHero
        title="Pricing & Availability"
        subtitle="Join the community of professionals at The Octagon."
        image={IMG + 'suite-1116.jpg'}
        crumbs={[{ label: 'Pricing & Availability' }]}
      />
      <section className="section">
        <div className="container">
          <div className="pricing-meta">
            <span className="info-chip info-chip--pink">
              <BadgePercent size={16} /> {note}
            </span>
            <span className="info-chip">
              <CalendarClock size={16} /> Updated on {formatDate(updatedAt)}
            </span>
          </div>

          <div className="filters">
            <div className="segmented" role="group" aria-label="Availability">
              <button className={!onlyAvailable ? 'active' : ''} onClick={() => setOnlyAvailable(false)}>
                All suites ({suites.length})
              </button>
              <button className={onlyAvailable ? 'active' : ''} onClick={() => setOnlyAvailable(true)}>
                Available ({availableCount})
              </button>
            </div>
            <div className="filters__selects">
              <label>
                <span className="sr-only">Type</span>
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="All">All types</option>
                  <option value="Window">Window</option>
                  <option value="Internal">Internal</option>
                </select>
              </label>
              <label>
                <span className="sr-only">Size</span>
                <select value={size} onChange={(e) => setSize(e.target.value)}>
                  <option value="All">All sizes</option>
                  {workstationTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.shortTitle}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <SuiteTable suites={filtered} />
        </div>
      </section>
      <CtaBand title="Want to know more about our shared office space?" />
    </>
  );
}
