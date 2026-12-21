import { useMemo, useState } from 'react';
import { BellRing, CalendarCheck, Check, Mail, Phone, RotateCcw, Trash2 } from 'lucide-react';
import { removeEnquiry, updateEnquiry, useStore } from '../../../services/store';
import { timeAgo } from '../../../lib/format';
import { emailjs } from '../../../config';

const STATUS_LABEL = { new: 'New', handled: 'Handled', notified: 'Notified' };

export default function Enquiries() {
  const enquiries = useStore((s) => s.enquiries);
  const [tab, setTab] = useState('tour');
  const list = useMemo(() => enquiries.filter((e) => e.kind === tab), [enquiries, tab]);
  const count = (k) => enquiries.filter((e) => e.kind === k && e.status === 'new').length;

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>Enquiries</h1>
          <p className="muted">
            Tour requests and "remind me" requests from the website.{' '}
            {emailjs.enabled ? 'Each one is also emailed to the office.' : 'Demo mode: emails are simulated, so check here.'}
          </p>
        </div>
      </header>

      <div className="segmented">
        <button className={tab === 'tour' ? 'active' : ''} onClick={() => setTab('tour')}>
          <CalendarCheck size={16} /> Tour requests {count('tour') > 0 && <span className="count">{count('tour')}</span>}
        </button>
        <button className={tab === 'reminder' ? 'active' : ''} onClick={() => setTab('reminder')}>
          <BellRing size={16} /> Reminder waitlist {count('reminder') > 0 && <span className="count">{count('reminder')}</span>}
        </button>
      </div>

      {list.length === 0 ? (
        <div className="empty-state empty-state--small">Nothing here yet.</div>
      ) : (
        <div className="enquiry-list">
          {list.map((e) => (
            <article key={e.id} className={`card enquiry ${e.status === 'new' ? 'enquiry--new' : ''}`}>
              <header>
                <div>
                  <strong>{e.name}</strong>
                  <span className={`status status--${e.status}`}>{STATUS_LABEL[e.status]}</span>
                </div>
                <span className="muted small">{timeAgo(e.createdAt)}</span>
              </header>
              <div className="enquiry__meta">
                <a href={`mailto:${e.email}`}>
                  <Mail size={14} /> {e.email}
                </a>
                {e.phone && (
                  <a href={`tel:${e.phone.replace(/\s/g, '')}`}>
                    <Phone size={14} /> {e.phone}
                  </a>
                )}
                {e.suite && <span>Suite {e.suite}</span>}
                {e.preferredDate && <span>Preferred: {e.preferredDate}</span>}
              </div>
              {e.message && <p>{e.message}</p>}
              <footer>
                {e.status === 'new' ? (
                  <button className="btn btn--ghost btn--sm" onClick={() => updateEnquiry(e.id, { status: 'handled' })}>
                    <Check size={16} /> Mark handled
                  </button>
                ) : (
                  <button className="btn btn--text btn--sm" onClick={() => updateEnquiry(e.id, { status: 'new' })}>
                    <RotateCcw size={16} /> Mark as new
                  </button>
                )}
                <a className="btn btn--text btn--sm" href={`mailto:${e.email}?subject=${encodeURIComponent('Areta Fitted Offices: your enquiry')}`}>
                  <Mail size={16} /> Reply
                </a>
                <button className="icon-btn text-danger" aria-label="Delete" onClick={() => confirm('Delete this enquiry?') && removeEnquiry(e.id)}>
                  <Trash2 size={16} />
                </button>
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
