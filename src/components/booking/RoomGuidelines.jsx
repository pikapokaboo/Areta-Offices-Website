import { useState } from 'react';
import Modal from '../ui/Modal';
import { useStore } from '../../services/store';

/** The meeting room rules, as text (justified, like Areta's printed version). */
export function GuidelinesText({ guidelines: g }) {
  return (
    <div className="guidelines">
      <h3>{g.title}</h3>
      <p>{g.intro}</p>
      <ul>
        {g.rules.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ul>
      {g.closing && <p>{g.closing}</p>}
    </div>
  );
}

/**
 * The guidelines in a popup.
 * With onAccept: licensees must tick and agree before they can book (first visit,
 * or after the admin asks everyone to agree again). Closing without agreeing calls onClose.
 */
export default function GuidelinesModal({ onAccept, onClose }) {
  const g = useStore((s) => s.content.roomGuidelines);
  const [read, setRead] = useState(false);
  const [busy, setBusy] = useState(false);

  const accept = async () => {
    setBusy(true);
    await onAccept(g.version);
    setBusy(false);
  };

  return (
    <Modal
      wide
      title="Meeting room guidelines"
      onClose={onClose}
      footer={
        onAccept ? (
          <>
            <label className="check guidelines__agree">
              <input type="checkbox" checked={read} onChange={(e) => setRead(e.target.checked)} />I have read and agree to these
              guidelines
            </label>
            <button className="btn btn--primary" disabled={!read || busy} onClick={accept}>
              {busy ? 'Saving…' : 'Continue to booking'}
            </button>
          </>
        ) : (
          <button className="btn btn--primary" onClick={onClose}>
            Close
          </button>
        )
      }
    >
      {onAccept && <p className="notice guidelines__notice">Please read these before booking a meeting room.</p>}
      <GuidelinesText guidelines={g} />
    </Modal>
  );
}
