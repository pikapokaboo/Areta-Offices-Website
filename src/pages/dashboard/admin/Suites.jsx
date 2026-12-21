import { useState } from 'react';
import { BellRing } from 'lucide-react';
import { updateEnquiry, updateSuite, useStore } from '../../../services/store';
import { sendEmail } from '../../../services/email';
import { useToast } from '../../../context/ToastContext';
import { formatDate, formatPrice } from '../../../lib/format';
import { workstationTypes } from '../../../data/seed';
import Modal from '../../../components/ui/Modal';

const CAPACITIES = ['1-3', '3-4', '3-5', '4-5', '5-6', '7-11'];

export default function Suites() {
  const suites = useStore((s) => s.suites);
  const updatedAt = useStore((s) => s.suitesUpdatedAt);
  const enquiries = useStore((s) => s.enquiries);
  const toast = useToast();
  const [notify, setNotify] = useState(null); // { suite, waiting[] }

  const setStatus = (suite, status) => {
    if (status === 'Available' && !suite.price) {
      toast(`Add a monthly price for suite ${suite.number} so visitors can see it.`, 'error');
    }
    updateSuite(suite.id, { status });
    if (status === 'Available') {
      const waiting = enquiries.filter((e) => e.kind === 'reminder' && e.suite === suite.number && e.status !== 'notified');
      if (waiting.length) setNotify({ suite: { ...suite, status }, waiting });
    }
  };

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>Suites &amp; pricing</h1>
          <p className="muted">
            Changes go live on the Pricing &amp; Availability page straight away. Last updated {formatDate(updatedAt)}.
          </p>
        </div>
      </header>

      <div className="table-card">
        <table className="table table--edit">
          <thead>
            <tr>
              <th>Suite</th>
              <th>Type</th>
              <th>Capacity</th>
              <th>Size group</th>
              <th>Price / month (S$)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {suites.map((s) => {
              const waiting = enquiries.filter((e) => e.kind === 'reminder' && e.suite === s.number && e.status !== 'notified').length;
              return (
                <tr key={s.id} className={s.status === 'Available' ? 'row-highlight' : ''}>
                  <td>
                    <strong>{s.number}</strong>
                    {waiting > 0 && (
                      <span className="waitlist-pill" title={`${waiting} waiting for a reminder`}>
                        <BellRing size={12} /> {waiting}
                      </span>
                    )}
                  </td>
                  <td data-label="Type">
                    <select value={s.type} onChange={(e) => updateSuite(s.id, { type: e.target.value })}>
                      <option>Window</option>
                      <option>Internal</option>
                    </select>
                  </td>
                  <td data-label="Capacity">
                    <select value={s.capacity} onChange={(e) => updateSuite(s.id, { capacity: e.target.value })}>
                      {CAPACITIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </td>
                  <td data-label="Group">
                    <select value={s.category} onChange={(e) => updateSuite(s.id, { category: e.target.value })}>
                      {workstationTypes.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.shortTitle}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td data-label="Price">
                    <PriceInput value={s.price} onCommit={(price) => updateSuite(s.id, { price })} />
                  </td>
                  <td data-label="Status">
                    <select className={`status-select status-select--${s.status.toLowerCase()}`} value={s.status} onChange={(e) => setStatus(s, e.target.value)}>
                      <option>Available</option>
                      <option>Occupied</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {notify && <NotifyWaitlist {...notify} onClose={() => setNotify(null)} />}
    </div>
  );
}

/** Saves on blur / Enter rather than on every keystroke. */
function PriceInput({ value, onCommit }) {
  const [draft, setDraft] = useState(value ?? '');
  const commit = () => {
    const n = draft === '' ? null : Math.max(0, Math.round(Number(draft)));
    if (n !== value) onCommit(Number.isFinite(n) ? n : null);
  };
  return (
    <input
      className="price-input"
      type="number"
      min="0"
      step="50"
      placeholder="-"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  );
}

function NotifyWaitlist({ suite, waiting, onClose }) {
  const toast = useToast();
  const contact = useStore((s) => s.content.contact);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      for (const e of waiting) {
        await sendEmail('available', {
          to_email: e.email,
          to_name: e.name,
          suite: suite.number,
          capacity: `${suite.capacity} workstations`,
          price: suite.price ? `${formatPrice(suite.price)}/month` : 'please enquire',
          reply_to: contact.email,
          phone: contact.phone,
        });
        updateEnquiry(e.id, { status: 'notified' });
      }
      toast(`Emailed ${waiting.length} ${waiting.length === 1 ? 'person' : 'people'} about suite ${suite.number}.`);
      onClose();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={`Suite ${suite.number} is available 🎉`}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn--text" onClick={onClose}>
            Not now
          </button>
          <button className="btn btn--primary" onClick={send} disabled={busy}>
            {busy ? 'Sending…' : `Email ${waiting.length} ${waiting.length === 1 ? 'person' : 'people'}`}
          </button>
        </>
      }
    >
      <p>These people asked to be reminded when this suite frees up:</p>
      <ul className="details-list">
        {waiting.map((e) => (
          <li key={e.id}>
            <BellRing size={16} /> {e.name} · {e.email}
          </li>
        ))}
      </ul>
    </Modal>
  );
}
