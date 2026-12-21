import { useState } from 'react';
import { Link } from 'react-router';
import { BellRing, CalendarCheck } from 'lucide-react';
import { formatPrice } from '../../lib/format';
import { workstationTypes } from '../../data/seed';
import ReminderModal from './ReminderModal';

const typeSlug = Object.fromEntries(workstationTypes.map((t) => [t.id, t.slug]));

/** Suite list: a table on desktop, stacked cards on mobile (same markup, CSS switches the layout). */
export default function SuiteTable({ suites, showView = true }) {
  const [reminderFor, setReminderFor] = useState(null);

  if (!suites.length) return <p className="muted center">No suites match these filters.</p>;

  return (
    <>
      <div className="suite-table" role="table" aria-label="Office suites">
        <div className="suite-table__head" role="row">
          <span role="columnheader">Office suite</span>
          <span role="columnheader">Type</span>
          <span role="columnheader">Capacity</span>
          <span role="columnheader">Cost (per month)</span>
          <span role="columnheader" className="sr-only">
            Actions
          </span>
        </div>
        {suites.map((s) => {
          const available = s.status === 'Available';
          return (
            <div className={`suite-row ${available ? 'suite-row--available' : ''}`} role="row" key={s.id}>
              <span role="cell" className="suite-row__num">
                <strong>{s.number}</strong>
                {available && <span className="badge badge--green">Available</span>}
              </span>
              <span role="cell" data-label="Type">
                {s.type}
              </span>
              <span role="cell" data-label="Capacity">
                {s.capacity} workstations
              </span>
              <span role="cell" data-label="Cost" className="suite-row__price">
                {available ? (
                  s.price ? (
                    <>
                      <strong>{formatPrice(s.price)}</strong>
                      <small>/mo</small>
                    </>
                  ) : (
                    'Enquire'
                  )
                ) : (
                  <span className="muted">Occupied</span>
                )}
              </span>
              <span role="cell" className="suite-row__actions">
                {available ? (
                  <Link to={`/book-a-tour?suite=${s.number}`} className="btn btn--primary btn--sm">
                    <CalendarCheck size={16} /> Book now
                  </Link>
                ) : (
                  <button className="btn btn--ghost btn--sm" onClick={() => setReminderFor(s)}>
                    <BellRing size={16} /> Request a reminder
                  </button>
                )}
                {showView && (
                  <Link to={`/workstations/${typeSlug[s.category]}`} className="btn btn--text btn--sm">
                    View
                  </Link>
                )}
              </span>
            </div>
          );
        })}
      </div>
      {reminderFor && <ReminderModal suite={reminderFor} onClose={() => setReminderFor(null)} />}
    </>
  );
}
