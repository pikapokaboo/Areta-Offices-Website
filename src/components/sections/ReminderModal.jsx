import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { BellRing } from 'lucide-react';
import Modal from '../ui/Modal';
import { addEnquiry, useStore } from '../../services/store';
import { sendEmail } from '../../services/email';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import Captcha, { captchaEnabled } from '../ui/Captcha';
import { useBotGuard } from '../../lib/botGuard';

/** "Request a reminder" for an occupied suite: joins the waitlist and emails the office. */
export default function ReminderModal({ suite, onClose }) {
  const { user } = useAuth();
  const officeEmail = useStore((s) => s.content.contact.email);
  const toast = useToast();
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', message: '' });
  const [busy, setBusy] = useState(false);
  const [captcha, setCaptcha] = useState(null);
  const captchaRef = useRef(null);
  const guard = useBotGuard();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (guard.looksLikeBot()) {
      onClose(); // pretend it worked; send nothing
      return;
    }
    if (captchaEnabled && !captcha) {
      toast('Please tick "I\'m not a robot" first.', 'error');
      return;
    }
    setBusy(true);
    try {
      // Save first: the request lands in the admin Enquiries inbox even if the email fails.
      await addEnquiry({ kind: 'reminder', name: form.name, email: form.email, phone: '', suite: suite.number, message: form.message });
      await sendEmail('reminder', {
        to_email: officeEmail,
        subject: `Reminder request for suite ${suite.number}`,
        heading: `Reminder request for suite ${suite.number}`,
        intro: 'Someone wants to be told when this suite becomes available.',
        phone: 'Not given',
        suite_label: 'Suite',
        extra_label: 'Size',
        extra_value: `${suite.capacity} workstations`,
        note: 'They are on the waitlist under Enquiries in the dashboard. When the suite frees up, mark it Available in Suites & pricing and the website will offer to email them.',
        from_name: form.name,
        reply_to: form.email,
        suite: suite.number,
        capacity: `${suite.capacity} workstations`,
        message: form.message || '(no message)',
        'g-recaptcha-response': captcha ?? '',
      }).catch((err) => console.warn('[email] reminder notification failed; the request is saved in Enquiries.', err));
      toast(`You're on the list. We'll email you when suite ${suite.number} becomes available.`);
      onClose();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      captchaRef.current?.reset();
      setBusy(false);
    }
  };

  return (
    <Modal title={`Remind me about suite ${suite.number}`} onClose={onClose}>
      <form onSubmit={submit} className="form">
        <input {...guard.trapField} />
        <div className="notice">
          <BellRing size={18} />
          <span>
            Suite {suite.number} ({suite.type}, {suite.capacity} workstations) is currently occupied. Leave your details and
            we'll email you as soon as it's available.
          </span>
        </div>
        <label className="field">
          <span>Full name *</span>
          <input required value={form.name} onChange={set('name')} autoComplete="name" />
        </label>
        <label className="field">
          <span>Email address *</span>
          <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        </label>
        <label className="field">
          <span>Anything we should know?</span>
          <textarea rows={3} value={form.message} onChange={set('message')} placeholder="e.g. team size, move-in date" />
        </label>
        <Captcha ref={captchaRef} onChange={setCaptcha} />
        <p className="form-consent">
          By sending this, you agree to us using your details to reply to you, as described in our{" "}
          <Link to="/privacy-policy" target="_blank">Privacy Policy</Link>.
        </p>
        <button className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Sending…' : 'Notify me'}
        </button>
      </form>
    </Modal>
  );
}
