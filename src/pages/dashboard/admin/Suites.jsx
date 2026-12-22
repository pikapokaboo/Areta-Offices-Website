import { useRef, useState } from 'react';
import { BellRing, Plus, Trash2 } from 'lucide-react';
import { addSuite, removeSuite, updateEnquiry, updateSuite, useStore } from '../../../services/store';
import { sendEmail } from '../../../services/email';
import { useToast } from '../../../context/ToastContext';
import { formatDate, formatPrice } from '../../../lib/format';
import { workstationTypes } from '../../../data/seed';
import Modal from '../../../components/ui/Modal';
import Captcha, { captchaEnabled } from '../../../components/ui/Captcha';

const CAPACITIES = ['1-3', '3-4', '3-5', '4-5', '5-6', '7-11'];

export default function Suites() {
  const suites = useStore((s) => s.suites);
  const updatedAt = useStore((s) => s.suitesUpdatedAt);
  const enquiries = useStore((s) => s.enquiries);
  const toast = useToast();
  const [notify, setNotify] = useState(null); // { suite, waiting[] }
  const [adding, setAdding] = useState(false);

  const remove = async (suite) => {
    if (!confirm(`Remove suite ${suite.number} from the website? This can't be undone (you can add it again later).`)) return;
    if (await removeSuite(suite.id)) toast(`Suite ${suite.number} removed.`);
  };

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
        <button className="btn btn--primary" onClick={() => setAdding(true)}>
          <Plus size={18} /> Add suite
        </button>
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
              <th aria-label="Remove" />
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
                  <td className="right">
                    <button className="icon-btn text-danger" onClick={() => remove(s)} aria-label={`Remove suite ${s.number}`} title="Remove suite">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {suites.length === 0 && <p className="muted center pad">No suites yet. Add one to show it on the Pricing page.</p>}
      </div>

      {adding && <AddSuite onClose={() => setAdding(false)} />}

      {notify && <NotifyWaitlist {...notify} onClose={() => setNotify(null)} />}
    </div>
  );
}

function AddSuite({ onClose }) {
  const toast = useToast();
  const suites = useStore((s) => s.suites);
  const [form, setForm] = useState({ number: '', type: 'Window', capacity: '1-3', category: workstationTypes[0].id, status: 'Occupied', price: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const number = form.number.trim();
  const taken = suites.some((s) => s.number.toLowerCase() === number.toLowerCase());

  const save = async (e) => {
    e.preventDefault();
    if (!number || taken) return;
    setBusy(true);
    const price = form.price === '' ? null : Math.max(0, Math.round(Number(form.price)));
    const ok = await addSuite({ ...form, number, price: Number.isFinite(price) ? price : null });
    setBusy(false);
    if (ok) {
      toast(`Suite ${number} added.`);
      onClose();
    }
  };

  return (
    <Modal
      title="Add a suite"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn--text" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn--primary" type="submit" form="add-suite" disabled={busy || !number || taken}>
            {busy ? 'Adding…' : 'Add suite'}
          </button>
        </>
      }
    >
      <form id="add-suite" className="form" onSubmit={save}>
        <div className="form__row">
          <label className="field">
            <span>Suite number</span>
            <input required autoFocus value={form.number} onChange={set('number')} placeholder="e.g. 11-20" maxLength={20} />
            {taken && <small className="text-danger">Suite {number} already exists.</small>}
          </label>
          <label className="field">
            <span>Type</span>
            <select value={form.type} onChange={set('type')}>
              <option>Window</option>
              <option>Internal</option>
            </select>
          </label>
        </div>
        <div className="form__row">
          <label className="field">
            <span>Capacity (workstations)</span>
            <select value={form.capacity} onChange={set('capacity')}>
              {CAPACITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Size group</span>
            <select value={form.category} onChange={set('category')}>
              {workstationTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.shortTitle}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="form__row">
          <label className="field">
            <span>Price / month (S$)</span>
            <input type="number" min="0" step="50" value={form.price} onChange={set('price')} placeholder="Optional" />
          </label>
          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={set('status')}>
              <option>Available</option>
              <option>Occupied</option>
            </select>
          </label>
        </div>
      </form>
    </Modal>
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
  const [captcha, setCaptcha] = useState(null);
  const captchaRef = useRef(null);

  // One email, everyone on the waitlist in Bcc (they can't see each other), with a copy
  // to the office. One email means one "I'm not a robot" tick, however long the list.
  const send = async () => {
    if (captchaEnabled && !captcha) {
      toast('Please tick "I\'m not a robot" first.', 'error');
      return;
    }
    setBusy(true);
    try {
      await sendEmail('available', {
        bcc: waiting.map((e) => e.email).join(','),
        suite: suite.number,
        capacity: `${suite.capacity} workstations`,
        price: suite.price ? `From ${formatPrice(suite.price)}/month, subject to quotation` : 'Subject to quotation',
        reply_to: contact.email,
        phone: contact.phone,
        'g-recaptcha-response': captcha ?? '',
      });
      await Promise.all(waiting.map((e) => updateEnquiry(e.id, { status: 'notified' })));
      toast(`Emailed ${waiting.length} ${waiting.length === 1 ? 'person' : 'people'} about suite ${suite.number}.`);
      onClose();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      captchaRef.current?.reset();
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
      <Captcha ref={captchaRef} onChange={setCaptcha} />
    </Modal>
  );
}
